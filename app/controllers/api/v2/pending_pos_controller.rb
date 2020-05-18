class Api::V2::PendingPosController < ActionController::API
  include ::SellerSkusHelper
  before_action :authenticate_user!
  impersonates :user

  def list_pending
    per_page   = params[:per_page] || 10
    page_num   = params[:page_num] || 1
    filters_hash = params[:filters_hash]
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    map_filters(params[:filters_hash])

    ((render json: { pending_pos: [] }, status: 200);return) if @search == 'none_xxx'

    render json: pending_pos_json(search: @search.to_s, user_id: @user_id, company_id: @company_id,page: page_num, per_page: per_page), status: 200
  end

  def index
    # params[:filters_hash] = "{\"filters\":[{\"field\": \"keyword\",\"operator\": \"like\",\"value\": \"order\"}, {\"field\": \"status\",\"operator\": \"=\",\"value\": 1}, {\"field\": \"user_id\",\"operator\": \"=\",\"value\": 8}, {\"field\": \"user_id\",\"operator\": \"=\",\"value\": 8}, {\"field\": \"created_at\",\"operator\": \">\",\"value\": \"2020-03-04 00:00:00\"}, {\"field\": \"created_at\",\"operator\": \"<\",\"value\": \"2020-03-04 23:59:59\"}], \"sortOptions\":{\"created_at\": \"DESC\", \"order_quantity\": \"ASC\"} }"
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = FiltersService.generate_query(params[:filters_hash], "pending_pos")
    order_string = FiltersService.get_order_string_new(params[:filters_hash][:sortOptions], "pending_pos")
    per_page   = params[:per] || 10
    page_num   = params[:page] || 1
    pending_pos = PendingPo.joins(:pending_po_index, vendoritem: [:seller_sku, :vendor]).where(query).order(order_string)
    total_records = pending_pos.count

    render json: {success: true, total_records: total_records, pending_pos: pending_pos.page(page_num).per(per_page).as_json({ all_info: true })}
  end

  def update
    pending_po = PendingPo.find(params[:id])
    pending_po.update(pending_po_params)
    render json: {success: true, pending_po: pending_po.as_json({ all_info: true })}
  end

  def update_bundle_quantity
    pending_po = PendingPo.find(params[:id])
    old_quantity = pending_po.bundle_quantity
    pending_po.update(pending_po_params)
    pending_po.bundle_quantity_changed_notification(old_quantity) if old_quantity != pending_po.bundle_quantity
    render json: {success: true, pending_po: pending_po_json(pending_po)}
  end

  def destroy
    pending_po = PendingPo.find(params[:id])
    ((render json: {success: false, message: "You cannot delete this pending po as some quantity already received against it."}, status: 422);return) if pending_po.received_quantity > 0
    pending_po_index = pending_po.pending_po_index
    pending_po.destroy
    pending_po_index.destroy unless pending_po_index.pending_pos.exists?
    render json: ({success: true, pending_po: pending_po}), status: 200
  end

  def companies
    companies = Company.joins(vendoritems: :pending_pos).uniq
    render json: { companies: companies, total_records: 0}, status: 200
  end

  def complete
    PendingPo.find(params[:id]).update(status: "Completed")
    render json: { success: true, message: "Updated Successfully!"}, status: 200
  end

  def recreate_sku
    pending_po = PendingPo.find(params[:id])
    seller_sku = pending_po.try(:vendoritem).try(:seller_sku)

    if seller_sku.present?
      puts "START _DELETE__"
      result = remove_sku_from_vendor(pending_po.vendoritem_id, false)
      ((render json: {success: false, message: result[:error_message]}, status: 422);return) if result[:status] == false

      puts "START CREATE__"

      result = recreate_skus_from_vendor(pending_po.vendoritem_id, true)
      puts result
      if (result[:status] == 200 && result[:error_message].blank?) || (result[:error_message].to_s.include? 'seller account is not approved to offer seller-fulfilled')
        pending_po.reload
        seller_sku = pending_po.try(:vendoritem).try(:seller_sku)
        if seller_sku.needed_refresh_prep
          update_prepinstructions(seller_sku.id)
          seller_sku.reload
        end
        puts "START FNSKU__"
        if seller_sku.fnsku.blank?
          r = update_shipplaninformation(seller_sku.id)
          puts r
        end
        puts "END FNSKU__"
      end
      if (result[:error_message].present?) && !(result[:error_message].to_s.include? 'seller account is not approved to offer seller-fulfilled')
        render json: result, status: 422
      else
        result[:message] = "Recreated Successfully. Warning: #{result[:error_message]}" if (result[:error_message].to_s.include? 'seller account is not approved to offer seller-fulfilled')
        render json: result, status: 200
      end
    else
      render json: { :success => false, :error_message => "Doesn't associate to any sku!", :msg => "Doesn't associate to any sku!" }, status: 422
    end
  end

  def receive
    box_qty = params[:box_qty].to_i
    case_qty = params[:case_qty].to_i
    working_qty = params[:working_qty].to_i
    loose_box = params[:loose_box]
    exp_date = params[:exp_date]
    pending_po = PendingPo.find(params[:id])
    if pending_po
      seller_sku = pending_po.try(:vendoritem).try(:seller_sku)
      if seller_sku.nil?
        render json: {status: false,msg: 'SellerSku is not created yet.'}, status: 422
        return
      end

      unless seller_sku.user.mws_key_valid
        render json: {status: false, msg: 'Please check the Amazon Key on your profile.'}, status: 422
        return
      end
      if seller_sku.needed_refresh_prep
        update_prepinstructions(seller_sku.id)
        seller_sku.reload
      end

      update_shipplaninformation(seller_sku.id)
      seller_sku.reload

      unless seller_sku.is_valid_fnsku
        render json: {status: false, msg: 'FNSKU is not created successfully. Please recreate the SKU after enable Amazon Barcode.'}, status: 422
        return
      end
      ppo_bundle_quantity = (pending_po.bundle_quantity.to_i < 1) ? 1 : pending_po.bundle_quantity.to_i
      work_order = nil
      if loose_box && (working_qty > 0)
        pending_po.received_quantity = pending_po.received_quantity + (working_qty * pending_po.bundle_quantity.to_i)
        if pending_po.save
          begin
            expired_date =  Date.strptime(exp_date, "%m/%d/%Y").to_s if exp_date
            work_order = pending_po.work_orders.create([{working_quantity: working_qty, expired_date: expired_date, vendoritem_id: pending_po.vendoritem_id, loose_box: true, by_new_flow: true, cost: ((working_qty * pending_po.cost)), on_create_box_status: "Loose", ppo_bundle_quantity: ppo_bundle_quantity, receiver_id: current_user.id}])
          rescue Exception => e
            work_order = pending_po.work_orders.create([{working_quantity: working_qty, vendoritem_id: pending_po.vendoritem_id, loose_box: true, by_new_flow: true, cost: ((working_qty * pending_po.cost)), on_create_box_status: "Loose", ppo_bundle_quantity: ppo_bundle_quantity, receiver_id: current_user.id}])
          end
          render json: {status: true, message: "Received and added to work order successfully!", pending_po: pending_po_json(pending_po), work_order: work_order }, status: 200
          return
        end
      else
        pending_po.received_quantity = pending_po.received_quantity + ((box_qty * case_qty) * pending_po.bundle_quantity.to_i)

        if pending_po.save
          if box_qty > 0 && case_qty > 0
            begin
              expired_date =  Date.strptime(exp_date, "%m/%d/%Y").to_s if exp_date
              work_order = pending_po.work_orders.create([{box_qty: box_qty, case_qty: case_qty, show_case_qty: case_qty, expired_date: expired_date, vendoritem_id: pending_po.vendoritem_id, by_new_flow: true, cost: ((box_qty * case_qty) * pending_po.cost), on_create_box_status: "Complete", ppo_bundle_quantity: ppo_bundle_quantity, receiver_id: current_user.id}])
            rescue Exception => e
              work_order = pending_po.work_orders.create([{box_qty: box_qty, case_qty: case_qty, show_case_qty: case_qty, vendoritem_id: pending_po.vendoritem_id, by_new_flow: true, cost: ((box_qty * case_qty) * pending_po.cost), on_create_box_status: "Complete", ppo_bundle_quantity: ppo_bundle_quantity, receiver_id: current_user.id}])
            end
          elsif box_qty * case_qty < 0
            last_out_bound = pending_po.work_orders.last
            unless last_out_bound.nil?
              last_out_bound.box_qty = (last_out_bound.box_qty + box_qty * case_qty / last_out_bound.case_qty).to_i
              last_out_bound.save
            end
          end
          render json: {status: true, message: "Received and added to work order successfully!", pending_po: pending_po_json(pending_po), work_order: work_order }, status: 200
          return
        end
      end
    end
    render json: {status: false, msg: 'Error occured when receive the item.'}, status: 422
  end

  def map_filters(filters_hash)
    return if filters_hash.blank? || filters_hash[:filters].blank?
    filters_hash[:filters].each do |filter|
      case filter[:field]
      when "keyword"
        @search = filter[:value]
      when "user_id"
        @user_id = filter[:value]
      when "company_id"
        @company_id = filter[:value]
      end
    end
  end

  def users
    if current_user.admin? || current_user.owner_worker?
      @users = User.joins(:pending_pos).distinct
      response = {
        users: @users
      }
    else
      response = {
        status: 404,
        message: "You are not allowed to do this action",
        users: []
      }
    end
    render json: response
  end

  private

  def user_vendoritems
    if current_user.admin? || current_user.owner_worker?
      Vendoritem.all
    elsif current_user.warehouse_worker?
        current_user.warehouse_manager.vendoritems
    else
      current_user.vendoritems
    end
  end

  def user_pending_pos
    if current_user.admin? || current_user.owner_worker?
      PendingPo.all
    elsif current_user.warehouse_worker?
      current_user.warehouse_manager.pending_pos
    else
      current_user.pending_pos
    end
  end

  def pending_pos_json(search:, page:, per_page:, user_id: nil, company_id: nil)
    address_ids = current_user.company.addresses.where(addressable_type: "Company").ids
    total_pos = user_pending_pos.joins(:pending_po_index, vendoritem: [{ seller_sku: :user }, :vendorasin, :vendor])
                                  .where(
                                    'vendoritems.asin LIKE :search OR vendoritems.upc LIKE :search OR '\
                                    'vendoritems.vendorsku LIKE :search OR lower(vendoritems.vendortitle) LIKE lower(:search) OR lower(vendorasins.name) LIKE lower(:search) OR seller_skus.sku LIKE :search OR  seller_skus.fnsku LIKE :search OR lower(seller_skus.item_name) LIKE lower(:search) OR pending_po_indices.po_name LIKE :search OR lower(vendors.name) LIKE lower(:search) OR lower(pending_po_indices.customer_code) LIKE lower(:search) OR lower(order_id) LIKE lower(:search) OR lower(pending_po_indices.po_code) LIKE lower(:search)',
                                    search: "%#{search}%"
                                  ).includes({ vendoritem: [{ vendorasin: :asin_sellers }, { seller_sku: { user: :company } }, :vendor] },
                                    :pending_po_index);

    pending_pos = total_pos.where(pending_po_indices: {company_address_id: address_ids})
    if current_user.is_owner? || current_user.owner_worker?
      po_ids = [total_pos.where('pending_pos.created_at < ?', "14 May 2020".to_date).ids, pending_pos.ids].flatten
      pending_pos = PendingPo.where(id: po_ids).joins(:pending_po_index, vendoritem: [{ seller_sku: :user }, :vendorasin, :vendor]).includes({ vendoritem: [{ vendorasin: :asin_sellers }, { seller_sku: { user: :company } }, :vendor] }, :pending_po_index);
    end
    pending_pos = pending_pos.where(users: { id: user_id }) if user_id.present?
    pending_pos = pending_pos.where(companies: { id: company_id }) if company_id.present?
    total_pending_pos = pending_pos.count
    pending_pos = pending_pos.page(page.to_i).per(per_page.to_i)

    {
      pending_pos: pending_pos.as_json(
        root: true,
        methods: %i[status_date_string order_cost remained missing shipped_packs confirmed_cost
                    confiremd_pack_qty labeling_fee bubble_fee polybag_fee bundle_fee box_fee],
        include: [
          {
            vendoritem: {
              methods: [:title], include: [:vendor, :vendorasin, seller_sku: { include: { user: { methods: :full_name, include: :company } } }]
            }
          },
          :pending_po_index
        ]
      ),
      total_records: total_pending_pos
    }
  end

  def pending_po_json(pending_po, user_id: nil)
    pending_po.as_json(
      root: true,
      methods: %i[status_date_string order_cost remained missing shipped_packs confirmed_cost
                  confiremd_pack_qty labeling_fee bubble_fee polybag_fee bundle_fee box_fee],
      include: [
        {
          vendoritem: {
            methods: [:title], include: [:vendor, :vendorasin, seller_sku: { include: { user: { methods: :full_name, include: :company } } }]
          }
        },
        :pending_po_index
      ]
    )
  end

  def pending_po_params
    params[:pending_po] = JSON.parse(params[:pending_po])
    params.require(:pending_po).permit(:bundle_quantity, :order_quantity, :received_quantity, :confirmed_qty, :paid_qty, :cost, :status, :order_id, :invoice_number)
  end

end
