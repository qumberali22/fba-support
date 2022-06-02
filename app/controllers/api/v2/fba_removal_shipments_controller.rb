class Api::V2::FbaRemovalShipmentsController < ActionController::API
  include ::SellerSkusHelper
  include ::UsersHelper

  before_action :authenticate_user!
  before_action :check_authorise_user, only: [:presigned_urls]
  before_action :set_fba_removal_shipment, only: [:update, :relist, :add_to_po, :generate_work_order]
  before_action :set_vendor, only: [:relist, :add_to_po, :check_valid_asin, :update]
  before_action :validate_new_sku, only: [:relist]
  before_action :validate_asin, only: [:relist]
  def get_records
    @fba_removal_shipments = current_user.fba_removal_shipments.joins(:seller_sku)

    filter_records
    sort_records
    total = @fba_removal_shipments.count
    @fba_removal_shipments = @fba_removal_shipments.page(params[:page_num] || 1).per(params[:per_page] || 10).joins(seller_sku: :user)
    render json: {
      total: total,
      items: @fba_removal_shipments.as_json(current_user: current_user, include: {seller_sku: {include: {user: {methods: :full_name}}}}, not_required_for_removal_orders: true)
    }
  end

  def removals
    @removalInvoices = RemovalInvoice.all
    @removalInvoices = @removalInvoices.joins(:removal_box_invoices).distinct
    # filter_records
    # sort_records

    total_invoices = @removalInvoices.count
    @removalInvoices = @removalInvoices.page(params[:page] || 1).per(params[:per_page] || 10)
    render json: {
      removalInvoices: @removalInvoices,
      total_records: total_invoices
    }
  end

  def users
    if current_user.admin?
      @users = User.joins(:fba_removal_shipments).distinct
      render json: {
        users: users_hash(@users)
      }
    else
      render json: {
        status: 404,
        message: "You are not allowed to do this action",
        users: []
      }
    end

  end

  def get_master_records
    @fba_removal_shipments = if current_user.all_data? 
                               FbaRemovalShipment.joins(:seller_sku)
                             else
                               current_user.fba_removal_shipments
                             end

    filter_records
    sort_records
    total = @fba_removal_shipments.count
    @fba_removal_shipments = @fba_removal_shipments.page(params[:page_num] || 1).per(params[:per_page] || 10).joins(seller_sku: :user)
    render json: {
      total: total,
      items: @fba_removal_shipments.as_json(current_user: current_user, include: {seller_sku: {include: {user: {methods: :full_name}}}}, not_required_for_removal_orders: true)
    }
  end

  def show
    @fba_removal_shipment = FbaRemovalShipment.where(tracking_number: params[:id])

    render json: {
      removal_shipment: @fba_removal_shipment.as_json(current_user: current_user)
    }
  end

  def update
    @removal_shipment = FbaRemovalShipment.find(params[:id])
    previous_sellable_quantity = @removal_shipment.sellable_quantity
    if @removal_shipment.update(fba_removal_shipment_params)
      @removal_shipment.manage_po_for_quantity(@vendor, previous_sellable_quantity)
      response = {success: true, message: 'Updated Successfully!', status: 200}
    else
      response = {success: false, message: @removal_shipment.errors.full_messages, status: 400}
    end
    render json: response
  end

  def add_to_po
    asin = @fba_removal_shipment.relist_asin
    relist_status = @fba_removal_shipment.relist_status

    if asin.present? && relist_status != 'Error'
      v_asin = Vendorasin.find_by_asin(@fba_removal_shipment.relist_asin)
    else
      user = @fba_removal_shipment.user
      sku = user.seller_skus.find(@fba_removal_shipment.seller_sku_id)
      v_asin = Vendorasin.find(sku.vendorasin_id)
      vendoritem = @vendor.vendoritems.where(vendorasin_id: v_asin.id, marketplace_id: 'ATVPDKIKX0DER').first_or_create
      vendoritem.update(packcount: v_asin.packagequantity, asin: v_asin.asin, vendortitle: v_asin.name)
    end

    ((render json: {success: false, message: "Cannot find any related asin"}, status: 422);return) if v_asin.blank?

    vendoritem = @vendor.vendoritems.find_by_vendorasin_id(v_asin.id)

    ((render json: {success: false, message: "Cannot find any item with given information"}, status: 422);return) if vendoritem.blank?

    render json: {success: true, message: "Item has been successfully added to PO."}, status: 200
  end

  def filter_records
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0

    format_filters

    filters.each do |filter|
      @fba_removal_shipments = @fba_removal_shipments.where('lower(seller_skus.fnsku) LIKE :search_term OR lower(seller_skus.sku) LIKE :search_term OR lower(tracking_number) LIKE :search_term OR lower(order_id) LIKE :search_term', search_term: "%#{filter[:value].downcase}%") if filter[:field] == "keyword" and filter[:value].present?
      @fba_removal_shipments = @fba_removal_shipments.where(user_id: filter[:value]) if filter[:field] == "user_id" and filter[:value].present?
      @fba_removal_shipments = @fba_removal_shipments.where(inventory_action: filter[:value]) if filter[:field] == "inventory_action" and filter[:value].present?
    end
  end

  def sort_records
    sortOptions = params[:filters_hash][:sortOptions] || {};
    return if sortOptions.empty?

    order_string = '';
    sortOptions.each do |key, value|
      if key.downcase.include? "full_name"
        order_string += "users.first_name,   users.last_name #{value.upcase}";
      elsif key.downcase.include? "seller_sku."
        order_string += "seller_skus.#{key.split('.')[-1]} #{value.upcase}";
      else
        order_string += "#{key} #{value.upcase}";
      end
    end

    if order_string != ''
      @fba_removal_shipments = @fba_removal_shipments.order(order_string)
    end
  end

  def format_filters
    params[:filters_hash][:filters].each do |filter|
      if filter[:field] == "status" or filter[:field] == "condition"
        next unless filter[:value].present?
        filter[:value] = [filter[:value]] if !(filter[:value].kind_of?(Array))#converting single string search to array to make search uniform with IN Operator for queries
        filter[:value] = filter[:value].select{|val| val.present? }
      end
    end
  end

  def presigned_urls
    params[:file_list] = JSON.parse(params[:file_list])
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if params[:file_list].blank?
    render json: {
      urls: FbaRemovalShipment.generate_presigned_urls(current_user, params)
    }
  end

  def by_tracking_id
    @fba_removal_shipments = FbaRemovalShipment.where("tracking_number LIKE ?", "%#{params[:tracking_id]}%")
    render json: {
      removal_shipments: @fba_removal_shipments.as_json(current_user: current_user)
    }
  end

  def check_authorise_user
    ((render json: {success: false, message: 'User is not Authorised for this action!'}, status: 401);return) if !(current_user.is_owner? || current_user.owner_worker?)
  end

  def relist
    @vendor.update(vendor_category_id: @vendor_category.id)
    if vendorasin.present?
      vendoritem = @vendor.vendoritems.where(vendorasin_id: vendorasin.id, marketplace_id: 'ATVPDKIKX0DER').first_or_create
      item_sku = current_user.seller_skus.find_by(vendorasin_id: vendorasin.id)
      vendoritem.update(packcount: vendorasin.packagequantity, asin: vendorasin.asin, vendortitle: vendorasin.name, seller_sku_id: item_sku.try(:id))

      @fba_removal_shipment.update(relist_status: 'Pending', relist_message: nil)

      if vendoritem.seller_sku_id.present?
        @fba_removal_shipment.update(relist_asin: params[:new_asin], relist_sku: item_sku.sku, relist_status: 'Completed', relist_message: "Completed Successfully!", assign_to_same_shipments: params[:assign_to_same_shipments])
        @fba_removal_shipment.assign_same_shipments if @fba_removal_shipment.assign_to_same_shipments
      else
        @fba_removal_shipment.update(relist_asin: params[:new_asin], relist_sku: params[:new_sku], assign_to_same_shipments: params[:assign_to_same_shipments])
        if Rails.env.production? || Rails.env.staging?
          ReListSkuWorker.perform_async('FbaRemovalShipment', @fba_removal_shipment.id, vendorasin.id, vendoritem.id, params[:new_sku], params[:assign_to_same_shipments])
        end
      end

      render json: {success: true, message: "ReList Job Added Successfully!"}, status: 200
    else
      render json: {success: false, message: "ASIN not found, Please try again later!"}, status: 200
    end
  end

  def fulfilled
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = FiltersService.generate_query(params[:filters_hash], "removal_shipment")
    fba_removal_shipments = current_user.fba_removal_shipments.where(fulfilled: true).page(params[:page_num] || 1).per(params[:per_page] || 10)

    render json: {
      fba_removal_shipments: fba_removal_shipments.as_json(current_user: current_user),
      total_records: current_user.fba_removal_shipments.where(fulfilled: true).count
    }
  end

  def check_valid_asin
    vendor_asin = Vendorasin.find_by(asin: params[:asin])
    ((render json: {found: false}, status: 422);return) if vendor_asin.blank?
    user = (params[:user_id].present?) ? User.find_by_id(params[:user_id]) : current_user
    item = user.seller_skus.valid.find_by(vendorasin_id: vendor_asin.id)
    ((render json: {found: item.present?, message: "The provided ASIN is already attached with other sku by removal vendor.", item: item}, status: 200))
  end

  def generate_work_order
    box_qty = params[:box_qty].to_i
    case_qty = params[:case_qty].to_i
    quantity = params[:quantity].to_i
    loose_box = params[:loose_box]

    ((render json: {success: false, message: 'Missing Parameter!'}, status: 422);return) if [params[:bundle_quantity]].any?(&:blank?)
    ppo_bundle_quantity = (params[:bundle_quantity].to_i < 1) ? 1 : params[:bundle_quantity].to_i

    seller_sku = @fba_removal_shipment.try(:vendoritem).try(:seller_sku)
    if seller_sku.nil?
      render json: {success: false,msg: 'SellerSku is not created yet.'}, status: 422
      return
    end

    unless seller_sku.user.mws_key_valid
      render json: {success: false, msg: 'Please check the Amazon Key on your profile.'}, status: 422
      return
    end
    if seller_sku.needed_refresh_prep
      update_prepinstructions(seller_sku.id)
      seller_sku.reload
    end

    if seller_sku.fnsku.blank? || !seller_sku.is_valid_fnsku
      update_shipplaninformation(seller_sku.id)
      seller_sku.reload
    end

    unless seller_sku.is_valid_fnsku
      render json: {success: false, msg: 'FNSKU is not created successfully. Please recreate the SKU after enable Amazon Barcode.'}, status: 422
      return
    end
    if loose_box && (quantity > 0)
      ((render json: {success: false, message: 'The quantity you want to ship should be less than or equal to sellable quantity!'}, status: 422);return) unless @fba_removal_shipment.sync_quantity(quantity)
      work_order = @fba_removal_shipment.work_orders.create({working_quantity: quantity, vendoritem_id: @fba_removal_shipment.vendoritem.id, loose_box: true, by_new_flow: true, cost: (quantity * @fba_removal_shipment.vendoritem.cost), on_create_box_status: "Loose", ppo_bundle_quantity: ppo_bundle_quantity })
      @fba_removal_shipment.update(inventory_action_completed: true)
      render json: {success: true, message: "Added to work order successfully!", fba_removal_shipment: @fba_removal_shipment}, status: 200
      return
    else
      quantity = (box_qty * case_qty)
      ((render json: {success: false, message: 'The quantity you want to ship should be less than or equal to sellable quantity!'}, status: 422);return) unless @fba_removal_shipment.sync_quantity(quantity)
      work_order = @fba_removal_shipment.work_orders.create([{box_qty: box_qty, case_qty: case_qty, show_case_qty: case_qty, vendoritem_id: @fba_removal_shipment.vendoritem.id, by_new_flow: true, cost: ((box_qty * case_qty) * @fba_removal_shipment.vendoritem.cost), on_create_box_status: "Complete", ppo_bundle_quantity: ppo_bundle_quantity }])
      @fba_removal_shipment.update(inventory_action_completed: true)
      render json: {success: true, message: "Added to work order successfully!", fba_removal_shipment: @fba_removal_shipment}, status: 200
      return
    end
    render json: {success: false, msg: 'Error occured when generate work order.'}, status: 422
  end

  private

  def fba_removal_shipment_params
    params[:fba_removal_shipment] = JSON.parse(params[:fba_removal_shipment])
    params.require(:fba_removal_shipment).permit(
      :received_quantity,
      :sellable_quantity,
      :unsellable_quantity,
      :user_note,
      :inventory_action,
      rs_images_attributes: [
        :id,
        :name,
        :url,
        :_destroy
      ]
    )
  end

  def vendorasin
    asin = Vendorasin.find_by(asin: params[:new_asin])
    if asin.blank?
      asin = Vendorasin.create(asin: params[:new_asin], fetched: 0, marketplace_id: 'ATVPDKIKX0DER')
    end
    asin
  end

  def validate_asin
    ((render json: {success: false, message: "Missing Parameter!"}, status: 422);return) if params[:new_asin].blank?
    response  = current_user.set_client.get_matching_product_for_id(ENV['MARKETPLACE_ID'], 'ASIN', params[:new_asin]).parse
    ((render json: {success: false, message: response["Error"]["Message"]}, status: 422);return) if response && (response["Error"]) && (response["Error"]["Message"].include? 'Invalid ASIN')
  end

  def set_fba_removal_shipment
    @fba_removal_shipment = FbaRemovalShipment.find(params[:id])
  end

  def validate_new_sku
    ((render json: {success: false, message: "The provided sku is already exist, please provide a new sku or leave this field blank to auto generate"}, status: 422);return) if current_user.seller_skus.valid.find_by_sku(params[:new_sku]).present?
    current_user.seller_skus.find_or_create_by(sku: params[:new_sku]) if params[:new_sku].present?
  end

  def set_vendor
    @vendor_category = VendorCategory.where(name: 'Removal').first_or_create
    @vendor = current_user.vendors.where(name: 'Removal Order').first_or_create
  end

end
