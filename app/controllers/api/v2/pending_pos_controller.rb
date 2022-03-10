class Api::V2::PendingPosController < ActionController::API
  include ::SellerSkusHelper
  include ::UsersHelper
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
    pending_pos = user_pending_pos.where(query).order(order_string)
    total_records = pending_pos.count

    render json: {success: true, total_records: total_records, pending_pos: pending_pos.page(page_num).per(per_page).as_json({ all_info: true })}
  end

  def update
    pending_po = PendingPo.find(params[:id])
    if pending_po.update(pending_po_params)
      response = { success: true, pending_po: pending_po.as_json(all_info: true , methods: [:available_quantity]) }
    else
      if pending_po.errors.full_messages.join(",").include?("Vendorsku has already been taken")
        response = { success: false, message: "This Vendor SKU is already assigned with the other Item under same PO. Please use different Vendor SKU." }
      else
        response = { success: false, message: ending_po.errors.full_messages.join(",") }
      end
    end
    render json: response
  end

  def update_bundle_quantity
    pending_po = PendingPo.find(params[:id])
    old_quantity = pending_po.bundle_quantity
    pending_po.update(pending_po_params)
    pending_po.bundle_quantity_changed_notification(old_quantity, current_user) if old_quantity != pending_po.bundle_quantity
    render json: {success: true, pending_po: pending_po_json(pending_po)}
  end

  def update_case_quantity
    pending_po = PendingPo.find(params[:id])
    pending_po.update(pending_po_params)
    render json: {success: true, pending_po: pending_po_json(pending_po)}
  end

  def destroy
    pending_po = PendingPo.find_by_id(params[:id])
    ((render json: {success: false, message: "Pending Po is not valid."}, status: 404);return) if pending_po.nil?
    ((render json: {success: false, message: "Can't remove this Pending Po,it is attached to a shipment."}, status: 422);return) if pending_po.inbound_shipment_items.present?
    ((render json: {success: false, message: "You cannot delete this pending po as some quantity already received against it."}, status: 422);return) if pending_po.received_quantity > 0
    pending_po_index = pending_po.pending_po_index
    ((render json: {success: false, message: "You cannot delete this Pending Po because it's already charged!"});return) if pending_po_index.charged
    pending_po.destroy
    pending_po_index.destroy unless pending_po_index.pending_pos.exists?
    render json: {success: true, message: 'Deleted successfully.'}, status: 200
  end

  def companies
    companies = Company.joins(vendoritems: :pending_pos).uniq
    render json: { companies: companies, total_records: 0}, status: 200
  end

  def complete
    PendingPo.find(params[:id]).update(completed: true)
    render json: { success: true, message: "Updated Successfully!"}, status: 200
  end

  def incomplete
    PendingPo.find(params[:id]).update(completed: false)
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

  def add_items_to_internal_storage
    pending_po = PendingPo.find_by_id(params[:id])
    ((render json: {success: false, message: "Pending Po is not valid."}, status: 404);return) if pending_po.nil?
    location  = Location.find_by_id(params[:location_id])
    pending_po.location_items.create(
      location_id: location.id,
      user_id: current_user.id,
      storeditem_id: pending_po&.vendoritem&.id,
      warehouse_id: location.warehouse_id,
      pending_po_id: pending_po.id,
      item_status: "Excessive",
      sellable_quantity: params[:sellable_quantity],
      unsellable_quantity: params[:unsellable_quantity],
      distro_cost: pending_po.cost.to_f
    )
    render json: {success: true, message: "Location Item Added Successfully!"}
  end

  def received_history
    pending_po = PendingPo.find_by_id(params[:id])
    ((render json: {success: false, message: "Pending Po is not valid."}, status: 404);return) if pending_po.nil?

    location_items = pending_po.location_items
    render json: {success: true, location_items: location_items}
  end

  def receive
    box_qty = params[:box_qty].to_i
    case_qty = params[:case_qty].to_i
    working_qty = params[:working_qty].to_i
    loose_box = params[:loose_box]
    exp_date = params[:exp_date]
    received_units = 0
    pending_po = PendingPo.find(params[:id])
    location = Location.find_by_id(params[:location_id])
    if pending_po.try(:id).present?
      seller_sku = pending_po.try(:vendoritem).try(:seller_sku)
      ((render json: {status: false, msg: 'SellerSku is not created yet.'}, status: 422);return) if seller_sku.nil?
      ((render json: {status: false, msg: "Can't receive completed PO."}, status: 422);return) if pending_po.pending_po_index.pending_status == "Completed"

      user = seller_sku.user
      ((render json: {status: false, msg: "Can't receive for user who hasn't any active subscription."}, status: 422);return) unless (user.qb_subscription || user.cancelled_qb_subscription)
      ((render json: {status: false, msg: "Can't receive for user with Basic plan."}, status: 422);return) if !(current_user.company.addresses.find_by(owner_address: true)) && ( (user.qb_subscription&.qb_plan&.name == "Basic") || (user.cancelled_qb_subscription&.qb_plan&.name == "Basic") )
      if user.declined_invoices_present? and !(user.is_owner_repricer?) and !(user.email == 'andrtlinn@gmail.com')
        UserMailer.notify_recieving_blocked(user).deliver_now
        render json: {status: false, msg: "Receiving is Blocked for this PO because of declined payments for Shipment Invoices!"}, status: 404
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
      # unless seller_sku.is_valid_fnsku
      #   render json: {status: false, msg: 'FNSKU is not created successfully. Please recreate the SKU after enable Amazon Barcode.'}, status: 422
      #   return
      # end
      ppo_bundle_quantity = (pending_po.bundle_quantity.to_i < 1) ? 1 : pending_po.bundle_quantity.to_i
      work_order = nil
      po_name = pending_po.pending_po_index.po_code || pending_po.pending_po_index.po_name
      order_id = pending_po.pending_po_index.order_id
      pending_po.pending_po_index.update(received_after_approval: true) if pending_po.pending_po_index.invoice_approved_at
      if loose_box && (working_qty > 0)
        units = (working_qty * pending_po.bundle_quantity.to_i)
        received_units = units
        pending_po.received_quantity = pending_po.received_quantity + units
        if pending_po.save
          begin
            expired_date =  Date.strptime(exp_date, "%Y-%m-%d").to_s if exp_date
            work_order = pending_po.work_orders.create({working_quantity: working_qty, expired_date: expired_date.to_date, vendoritem_id: pending_po.vendoritem_id, loose_box: true, by_new_flow: true, cost: ((working_qty * pending_po.cost)), on_create_box_status: "Loose", ppo_bundle_quantity: ppo_bundle_quantity, receiver_id: current_user.id, po_name: po_name, order_id: order_id})
          rescue Exception => e
            work_order = pending_po.work_orders.create({working_quantity: working_qty, vendoritem_id: pending_po.vendoritem_id, loose_box: true, by_new_flow: true, cost: ((working_qty * pending_po.cost)), on_create_box_status: "Loose", ppo_bundle_quantity: ppo_bundle_quantity, receiver_id: current_user.id, po_name: po_name, order_id: order_id})
          end
          location.add_items_by_work_order(work_order, units) if (seller_sku.sku_status != "OK") && location
          render json: {status: true, message: "Received and added to work order successfully!", pending_po: pending_po_json(pending_po), work_order: work_order }, status: 200
          return
        end
      else
        units = ((box_qty * case_qty) * pending_po.bundle_quantity.to_i)
        received_units = units
        pending_po.received_quantity = pending_po.received_quantity + units

        if pending_po.save
          if box_qty > 0 && case_qty > 0
            begin
              expired_date =  Date.strptime(exp_date, "%Y-%m-%d").to_s if exp_date
              work_order = pending_po.work_orders.create({box_qty: box_qty, case_qty: case_qty, show_case_qty: case_qty, expired_date: expired_date.to_date, vendoritem_id: pending_po.vendoritem_id, by_new_flow: true, cost: ((box_qty * case_qty) * pending_po.cost), on_create_box_status: "Complete", ppo_bundle_quantity: ppo_bundle_quantity, receiver_id: current_user.id, po_name: po_name, order_id: order_id})
            rescue Exception => e
              work_order = pending_po.work_orders.create({box_qty: box_qty, case_qty: case_qty, show_case_qty: case_qty, vendoritem_id: pending_po.vendoritem_id, by_new_flow: true, cost: ((box_qty * case_qty) * pending_po.cost), on_create_box_status: "Complete", ppo_bundle_quantity: ppo_bundle_quantity, receiver_id: current_user.id, po_name: po_name, order_id: order_id})
            end
            location.add_items_by_work_order(work_order, units) if (seller_sku.sku_status != "OK") && location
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

      calculate_and_add_units_for_received(current_user.id, received_units)
      if current_user.is_affiliate_manager.nil? && current_user.affiliate_manager_id.present?
        calculate_and_add_units_for_received(current_user.affiliate_manager_id, received_units)
      elsif current_user.is_owner_warehouse && pending_po.pending_po_index_id.present?
        pending_po_index = PendingPoIndex.find_by_id(pending_po.pending_po_index_id)
        if pending_po_index.vendor.user != current_user
          calculate_and_add_units_for_received(pending_po_index.vendor.user.id, received_units)
        end
      end
      ((render json: {status: true, message: "Received and added to work order successfully!", pending_po: pending_po_json(pending_po), work_order: work_order }, status: 200); return)
    end
    render json: {status: false, msg: 'Error occured when receive the item.'}, status: 422
  end

  def calculate_and_add_units_for_received(user_id, received_units)
    dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user_id).first_or_create!
    dashboard.update(recieved_unit: dashboard.recieved_unit + received_units, recieved_shipment: dashboard.recieved_shipment + 1)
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
      when "only_completed"
        @only_completed = filter[:value]
      when "smart_keyword"
        @smart_keyword = filter[:value]
      end
    end
  end

  def users
    @users = if current_user.admin? || current_user.owner_worker?
                User.joins(:pending_pos).distinct
             elsif current_user.is_affiliate_manager?
                current_user.affiliates.joins(:pending_pos).distinct
             else
              [current_user]
             end

    render json: { users: users_hash(@users), message: "Users Fetched Successfully!" }, status: 200
  end

  def create_ship_plan
    pending_po = PendingPo.find_by(id: params[:id])
    ((render json: {status: false, message: 'Pending Po is not valid.'}, status: 404);return) if pending_po.nil?
    ((render json: {status: false, message: 'Missing Parameters!'}, status: 422 );return) if params[:quantity].nil?
    ((render json: {success: false, message: "No more quantity available for shipment!"}, status: 422);return) if pending_po.quantity_available_for_shipment <= 0
    qty = params[:quantity].to_i
    pending_po_index = pending_po.pending_po_index

    address = pending_po_index.vendor_address

    ((render json: {status: false, message: 'Vendor address not provided!'}, status: 404 );return) if address.blank?
    warehouse_address = address.warehouse_address

    pending_po.inbound_shipplan_items.joins(:inbound_shipplan).pluck(:inbound_shipplan_id).each do |plan_id|
      ship_plan = InboundShipplan.find_by(id: plan_id)
      ship_plan.destroy unless ship_plan.nil?
    end

    pending_po.reload

    sku = pending_po.vendoritem.seller_sku

    ((render json: {status: false, message: 'Seller SKU information is not existed.'}, status: 422 );return) if sku.nil?

    # ((render json: {status: false, message: "Can't create plan because Sku status is not ok, and it is#{sku.sku_status}!"}, status: 422);return) unless sku.sku_status == "OK"

    user = sku.user
    puts user.id, 'User'
    ((render json: {status: false, message: 'Customer\'s API KEY is not valid.'}, status: 422);return) if user.nil? || user.mws_key_valid == false

    update_prepinstructions(sku.id) if sku.needed_refresh_prep

    sku.reload
    ((render json: {status: false, message: "Selected SKU is not valid on Marketplaces"}, status: 422);return) if sku.is_invalid? || sku.prepinstruction.nil?

    inbound_shipment_plan_request_items = []

    prep_details = []
    sku.prepinstruction. split(',').each do |prep|
      prep_detail = {
        prep_instruction: prep,
        prep_owner: "SELLER"
      }
      prep_details << prep_detail
    end
    case_qty = params[:are_cases_required] ? pending_po.case_quantity/pending_po.bundle_quantity : 1
    inbound_shipment_plan_request_item = {
      seller_sku: sku.sku,
      quantity: qty,
      prep_details_list: prep_details, #need to check
      quantity_in_case: case_qty
    }
    inbound_shipment_plan_request_items << inbound_shipment_plan_request_item

    ((render json: {status: false, message: "Selected SKU is not valid to create Shipplan"}, status: 422);return) if inbound_shipment_plan_request_items.count == 0

    opts = {
      ship_to_country_code: "US",
      label_prep_preference: params[:label_type] ? params[:label_type] : "SELLER_LABEL"
    }
    client = MWS.fulfillment_inbound_shipment(marketplace: user.mws_market_place_id,
      merchant_id: user.seller_id.to_s.upcase,
      aws_access_key_id: $mws_developer_id,
      auth_token: user.mws_access_token,
      aws_secret_access_key: $mws_developer_secret)
    begin
      result = client.create_inbound_shipment_plan(warehouse_address, inbound_shipment_plan_request_items,opts).parse
    rescue Exception => error
      error_message = error.message
      message_words = error_message.split(" ")
      error_sku = ""
      message_words.each_with_index do |m, index|
        if m == "MSKU" && message_words[index + 2] == "with"
          error_sku = message_words[index + 1]
          error_sku = user.seller_skus.find_by(:sku => error_sku)
          break
        end
      end

      if error_sku.blank?
        sku_n = extract_string(error_message, "sku=", ",")
        error_sku = user.seller_skus.find_by(sku: sku_n)
        @reason = extract_string(error_message, "reason=", "]")&.delete(")")
      end

      if error_sku.present?
        if error_message.downcase.include? "reason HAZMAT".downcase
          error_sku.sku_status = "HAZMAT"
        elsif error_message.downcase.include? "reason ITEM_INELIGIBLE".downcase
          error_sku.sku_status = "ITEM_INELIGIBLE"
        elsif error_message.downcase.include? "reason ITEM_STRANDED".downcase
          error_sku.sku_status = "ITEM_STRANDED"
        elsif @reason.present?
          error_sku.sku_status = @reason
        else
          error_sku.sku_status = error_message
        end
        error_sku.save
        error_sku.reload
      else
        sku.update(sku_status: error_message.first(200))
        sku.reload
      end
      ((render json: {status: false, message: error.message, pending_po: pending_po}, status: 422);return)
    end
    unless result["InboundShipmentPlans"]["member"].nil?
      members = Array.wrap result["InboundShipmentPlans"]["member"]
      members.each do |shipment|
        destination_fulfillment_center_id = shipment["DestinationFulfillmentCenterId"]
        shipplan_id = shipment["ShipmentId"]
        ship_address = shipment["ShipToAddress"]
        shipplan = user.inbound_shipplans.create(
          shipplan_id: shipplan_id,
          shipment_name: "#{user.first_name[0..2]}_#{Time.now.strftime("%m_%d_%Y")}_#{destination_fulfillment_center_id}",
          postal_code: warehouse_address[:postal_code],
          name: warehouse_address[:name],
          city: warehouse_address[:city],
          country_code: warehouse_address[:country_code],
          state_or_province_code: warehouse_address[:state_or_province_code],
          address_line1: warehouse_address[:address_line1],
          address_line2: warehouse_address[:address_line2],
          are_cases_required: params[:are_cases_required],
          destination_fulfillment_center_id:  destination_fulfillment_center_id,
          ship_to_city: ship_address["City"],
          ship_to_postal_code: ship_address["PostalCode"],
          ship_to_name: ship_address["Name"],
          ship_to_address1: ship_address["AddressLine1"],
          ship_to_address2: ship_address["AddressLine2"],
          ship_to_state: ship_address["StateOrProvinceCode"],
          label_prep_type: "SELLER_LABEL")

        next if shipplan.nil?
        items = Array.wrap (shipment["Items"])
        items.each do |item|
          fnsku = item["member"]["FulfillmentNetworkSKU"]
          seller_sku = item["member"]["SellerSKU"]
          quantity = item["member"]["Quantity"].to_i
          inbound_shipplan_item = {inbound_shipplan_id: shipplan.id, ship_qty: quantity, case_qty: case_qty, pending_po_id: pending_po.id}
          plan_item = InboundShipplanItem.create(inbound_shipplan_item)
          unless sku.nil?
            sku.fnsku = fnsku
            sku.inbound_destination = destination_fulfillment_center_id
            sku.sku_status = "OK"
            sku.save
          end
        end
      end
    end

    render json: {status: true, message: 'Shipment plan created successfully.', pending_po: pending_po}, status: 200
  end

  def check_sku
    pending_po = PendingPo.find_by_id(params[:id])
    ((render json: {success: false, message: "Pending Po is not valid."}, status: 404);return) if pending_po.nil?
    seller_sku = pending_po.vendoritem.seller_sku
    user = pending_po.vendoritem.seller_sku.user
    sku = GenerateTestShipmentPlanService.new(user, seller_sku, 1).generate_shipment_plan
    if sku.try(:sku_status)&.include?("GetPrepInstructionsForSKU")
      update_prepinstructions(sku.id)
      GenerateTestShipmentPlanService.new(user, seller_sku, 1).generate_shipment_plan
    end
    render json: pending_po_json(pending_po), status: 200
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
      PendingPo.normal_pos.joins(:pending_po_index, vendoritem: [:seller_sku, :vendor, :vendorasin])
    elsif current_user.warehouse_worker?
      if current_user.worker_of_affiliate?
        current_user.warehouse_manager.pending_pos_for_work_orders
      else
        current_user.warehouse_manager.pending_pos.normal_pos.joins(:pending_po_index, vendoritem: [:seller_sku, :vendor, :vendorasin])
      end
    else
      current_user.pending_pos_for_work_orders
    end
  end

  def pending_pos_json(search:, page:, per_page:, user_id: nil, company_id: nil)
    address_ids = current_user.company.addresses.where(addressable_type: "Company").ids
    total_pos = @only_completed.present? ? user_pending_pos.where(completed: true) : user_pending_pos.where(completed: false)
    total_pos = total_pos.joins(:pending_po_index, vendoritem: [{ seller_sku: :user }, :vendorasin, :vendor])
                                  .where(
                                    'vendoritems.asin LIKE :search OR vendoritems.upc LIKE :search OR '\
                                    'vendoritems.vendorsku LIKE :search OR lower(vendoritems.vendortitle) LIKE lower(:search) OR lower(vendorasins.name) LIKE lower(:search) OR seller_skus.sku LIKE :search OR  seller_skus.fnsku LIKE :search OR lower(seller_skus.item_name) LIKE lower(:search) OR lower(vendors.name) LIKE lower(:search) OR lower(pending_po_indices.customer_code) LIKE lower(:search) OR lower(vendorasins.upc) LIKE lower(:search) OR lower(vendorasins.asin) LIKE lower(:search) ',
                                    search: "%#{search}%"
                                  ).includes({ vendoritem: [{ vendorasin: :asin_sellers }, { seller_sku: { user: :company } }, :vendor] },
                                    :pending_po_index)
    total_pos = total_pos.where('lower(pending_po_indices.order_id) LIKE lower(:search) OR lower(pending_po_indices.po_code) LIKE lower(:search) OR lower(pending_po_indices.po_name) LIKE lower(:search)', search: "%#{@smart_keyword}%") if @smart_keyword.present?
    pending_pos = total_pos.where(pending_po_indices: { for_bulk_shipment: false })
    pending_pos = total_pos.where(pending_po_indices: {company_address_id: address_ids})
    if current_user.is_owner? || current_user.owner_worker?
      po_ids = [total_pos.where('pending_pos.created_at < ?', "14 May 2020".to_date).ids, pending_pos.ids].flatten
      pending_pos = PendingPo.where(id: po_ids).joins(:pending_po_index, vendoritem: [{ seller_sku: :user }, :vendorasin, :vendor]).includes({ vendoritem: [{ vendorasin: :asin_sellers }, { seller_sku: { user: :company } }, :vendor] }, :pending_po_index);
    end
    pending_pos = pending_pos.where(users: { id: user_id }) if user_id.present?
    pending_pos = pending_pos.where(companies: { id: company_id }) if company_id.present?
    total_pending_pos = pending_pos.count
    pending_pos = pending_pos.page(page.to_i).per(per_page.to_i)

    {pending_pos: pending_pos.as_json(list_pending: true), total_records: total_pending_pos}
  end

  def pending_po_json(pending_po, user_id: nil)
    pending_po.as_json(
      root: true,
      methods: %i[status_date_string order_cost remained missing shipped_packs confirmed_cost
                  confiremd_pack_qty labeling_fee bubble_fee polybag_fee bundle_fee box_fee are_images_exist],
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
    params.require(:pending_po).permit(:bundle_quantity, :case_quantity,
                                       :order_quantity, :received_quantity,
                                       :confirmed_qty, :paid_qty, :cost,
                                       :status, :order_id, :invoice_number,
                                       :ship_fee, :quantity_on_invoice,
                                       :reimbursed, :distro_cost,
                                       :corrective_action,
                                       :vendor_credit, :amazon_credit, :notes,
                                       :amazon_corrective_actions, :vendorsku)
  end


end
