class Api::V2::LocationsController < ActionController::API
  include ::SellerSkusHelper
  include UsersHelper

  before_action :authenticate_user!
  before_action :set_user, only: [:create, :update, :remove_items]
  before_action :setup_user, only: [:add_items_to_storage]
  before_action :check_location_availability, only: [:create]
  after_action  :update_log_history, only: [:remove_items]
  before_action :set_location_item, only: [:relist, :add_to_po, :generate_work_order, :check_sku]
  before_action :validate_quantity, only: [:relist, :add_to_po, :generate_work_order]
  before_action :validate_new_sku, only: [:relist]
  before_action :validate_asin, only: [:relist]
  before_action :check_quantity, only: [:location_removal_request, :un_assing_location]
  impersonates :user

  def index
    warehouse = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    locations = Location.where(warehouse_id: warehouse.id).joins(:location_items)
    locations = locations.distinct.where('locations.warehouse_id = ? OR locations.user_id IS NULL', params[:user_id]) if params[:user_id]
    locations = locations.distinct.where('locations.warehouse_id = ?', params[:warehouse_id]) if params[:warehouse_id]
    render json: locations.distinct.as_json, status: 200
  end

  def vendors
    user = User.find_by_id(params[:user_id])
    ((render json: {success: false, message: 'Invalid user id!'}, status: 422);return) if user.blank?
    render json: user.vendors, status: 200
  end

  def get
    @warehouse = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    locations = Location.where(warehouse_id: @warehouse.id)
    if params[:location_with_items] == "true"
      locations = params[:user_id].present? ? locations.where('user_id=? OR user_id IS NULL', params[:user_id]).joins(:location_items) : locations.joins(:location_items)
      render json: locations.distinct, status: 200
    else
      locations = params[:user_id].present? ? locations.where('user_id=? OR user_id IS NULL', params[:user_id]) : locations
      render json: locations, status: 200
    end
  end

  def stored_items_by_user
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    map_filters(params[:filters_hash])
    location_items = current_user.location_items.left_outer_joins(storeditem: [:seller_sku, :vendorasin])
    location_items = location_items.where(':search OR seller_skus.item_name LIKE :search OR seller_skus.sku LIKE :search OR lower(vendoritems.vendortitle) LIKE lower(:search) OR lower(vendorasins.name) LIKE lower(:search) OR vendoritems.asin LIKE :search OR vendorasins.asin LIKE :search', search: "%#{@search}%") if @search.present?
    location_items = location_items.where(location_id: @location_id) if @location_id.present?
    location_items = location_items.where(warehouse_id: @warehouse_id) if @warehouse_id.present?
    location_items = location_items.where("vendoritems.vendor_id = ?", @vendor_id) if @vendor_id.present?
    location_items = location_items.gated_skus if @gated
    totalRecords = location_items.count
    location_items = location_items.page(params[:page_num] || 1).per(params[:per_page] || 10) if params[:page_num] && params[:per_page]
    render json: {locations: location_items, vendors: Vendor.joins(vendoritems: :location_items).distinct, totalRecords: totalRecords }, status: 200
  end

  def stored_items
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    map_filters(params[:filters_hash])
    warehouse = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    location_items = LocationItem.where(warehouse_id: warehouse.id).left_outer_joins(storeditem: [:seller_sku, :vendorasin])
    location_items = location_items.where('seller_skus.item_name LIKE :search OR seller_skus.sku LIKE :search OR lower(vendoritems.vendortitle) LIKE lower(:search) OR lower(vendorasins.name) LIKE lower(:search) OR vendoritems.asin LIKE :search OR vendorasins.asin LIKE :search', search: "%#{@search}%") if @search.present?
    location_items = location_items.where(user_id: @user_id) if @user_id.present?
    location_items = location_items.where(location_id: @location_id) if @location_id.present?
    location_items = location_items.where("vendoritems.vendor_id = ?", @vendor_id) if @vendor_id.present?
    location_items = location_items.gated_skus if @gated
    totalRecords = location_items.count
    location_items = location_items.page(params[:page_num] || 1).per(params[:per_page] || 10) if params[:page_num] && params[:per_page]
    render json: {locations: location_items, vendors: Vendor.joins(vendoritems: :location_items).distinct, totalRecords: totalRecords }, status: 200
  end

  def create
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if [location_params["pallet"], location_params["row"]].any?(&:blank?)
    assign_location
    message = @location.add_items(location_params["location_items"])
    FbaRemovalShipment.find_by_id(location_params["fba_removal_shipment_id"]).update(inventory_action_completed: true) if location_params["fba_removal_shipment_id"] && FbaRemovalShipment.find_by_id(location_params["fba_removal_shipment_id"]) && (message.include? " successfully")
    render json: {success: true, message: message}, status: 200
  end

  def add_items_to_storage
    @location = Location.find_by_id(params[:id])
    @warehouse = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    ((render json: {success: false, message: 'Location is already in use by other user!'}, status: 422);return) if @location && @user && @location.user_id && @location.user_id != @user.id
    message, status = @location.insert_items(params[:location_items], params[:vendor_id])
    render json: {success: (message.include? " successfully") ? true : false, message: message}, status: status
  end

  def update
    item = location_params["location_item"]
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if [item["storeditem_id"]].any?(&:blank?)
    render json: {location_item: Location.find(params[:id]).update_or_add_location(item), success: true}, status: 200
  end

  def update_storeditem_quantity
    location_item = LocationItem.find(params[:id])
    location_item.update(sellable_quantity: params[:sellable_quantity].to_i) if params[:sellable_quantity].present?
    location_item.update(unsellable_quantity: params[:unsellable_quantity].to_i) if params[:unsellable_quantity].present?
    render json: {success: true, location_item: location_item}, status: 200
  end

  def remove_items
    @location = Location.find(params[:id])
    @warehouse = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    render json: {success: true, message: @location.remove_items_from_location(location_params["location_items"])}, status: 200
  end

  def relist
    storeditem = @location_item.storeditem
    vendor = storeditem.vendor
    @location_item.update(relist_asin: params[:new_asin], relist_sku: params[:new_sku])
    if @seller_sku.present? && (@vendorasin.seller_skus.find_by_sku(params[:new_sku]).present?)
      vendor_name = (vendor.name.include? "ReLabel") ? vendor.name : vendor.name + " ReLabel"
      vendor = @location_item.user.vendors.where(name: vendor_name).first_or_create
      vendoritem = vendor.vendoritems.find_by(vendorasin_id: vendorasin.id, seller_sku_id: @seller_sku.id)
      unless vendoritem
        vendoritem = vendor.vendoritems.where(vendorasin_id: vendorasin.id, marketplace_id: 'ATVPDKIKX0DER').first_or_create
        vendoritem.update(seller_sku_id: @seller_sku.id)
      end
      @location_item.update(storeditem_id: vendoritem.id, relist_status: 'Completed', relist_asin: nil, relist_sku: nil)
      ((render json: {success: true, message: "Existing Sku has attached successfully!", location_item: @location_item}, status: 200);return)
    end
    @location_item.update(relist_status: 'Pending', relist_message: nil)
    if Rails.env.production? || Rails.env.staging?
      ReLableSkuWorker.perform_async('LocationItem', @location_item.id, vendorasin.id, vendor.id, params[:new_sku])
    end

    render json: {location_item: @location_item, success: true, message: "ReList Job Added Successfully!"}, status: 200
  end

  def users
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    @users = if user.is_affiliate_manager?
              users  = user.affiliates
              users.to_a.unshift(user) if user.mws_key_valid
              users
             elsif user.is_owner?
              User.all
             else
              [user]
            end
    render json: users_hash(@users), status: 200
  end

  def warehouses_by_user
    user = params[:user_id].present? ? User.find_by_id(params[:user_id]) : current_user
    users = User.where(id: Location.where(user_id: user.id).pluck(:warehouse_id))
    warehouses = []
    users.each do |user_warehouse|
      warehouse = user_warehouse.owner_warehouses
      warehouses << warehouse if warehouse.present?
    end
    render json: {warehouses: warehouses}, status: 200
  end

  def add_to_po
    ((render json: {success: false, message: 'The quantity you want to ship should be less than or equal to sellable quantity!'}, status: 422);return) unless @location_item.update_staging_quantity(staging_quantity)
    @location_item.auto_add_to_po(@location_item.storeditem)
    render json: {location_item: @location_item, success: true, message: "Item has been successfully added to PO."}, status: 200
  end

  def generate_work_order
    box_qty = params[:box_qty].to_i
    case_qty = params[:case_qty].to_i
    quantity = params[:quantity].to_i
    loose_box = params[:loose_box]

    ((render json: {success: false, message: 'Missing Parameter!'}, status: 422);return) if params[:bundle_quantity].blank?
    ppo_bundle_quantity = (params[:bundle_quantity].to_i < 1) ? 1 : params[:bundle_quantity].to_i

    seller_sku = @location_item.try(:storeditem).try(:seller_sku)
    warehouse_id = (current_user.id == @location_item.warehouse_id) ? @location_item.user_id : @location_item.warehouse_id
    warehouse = User.find_by_id(warehouse_id)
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
      stag_qty = quantity * ppo_bundle_quantity
      ((render json: {success: false, message: 'The quantity you want to ship should be less than or equal to sellable quantity!'}, status: 422);return) unless @location_item.update_staging_quantity(stag_qty)
      work_order = @location_item.work_orders.create({working_quantity: quantity, vendoritem_id: @location_item.storeditem_id, receiver_id: @location_item.warehouse_id, loose_box: true, by_new_flow: true, cost: (quantity * @location_item.storeditem.cost), on_create_box_status: "Loose", ppo_bundle_quantity: ppo_bundle_quantity})
      UserMailer.item_added_to_work_order_by_is(warehouse, seller_sku, @location_item&.storeditem&.vendorasin&.asin, quantity, @location_item.location).deliver_now
      render json: {success: true, message: "Added to work order successfully!", location_item: @location_item, work_order: work_order }, status: 200
      return
    else
      stag_qty = (box_qty * case_qty) * ppo_bundle_quantity
      ((render json: {success: false, message: 'The quantity you want to ship should be less than or equal to sellable quantity!'}, status: 422);return) unless @location_item.update_staging_quantity(stag_qty)
      work_order = @location_item.work_orders.create([{box_qty: box_qty, case_qty: case_qty, show_case_qty: case_qty, vendoritem_id: @location_item.storeditem_id, receiver_id: @location_item.warehouse_id, by_new_flow: true, cost: ((box_qty * case_qty) * @location_item.storeditem.cost), on_create_box_status: "Complete", ppo_bundle_quantity: ppo_bundle_quantity}])
      UserMailer.item_added_to_work_order_by_is(warehouse, seller_sku, @location_item&.storeditem&.vendorasin&.asin, quantity, @location_item.location).deliver_now
      render json: {success: true, message: "Added to work order successfully!", location_item: @location_item, work_order: work_order }, status: 200
      return
    end
    render json: {success: false, msg: 'Error occured when generate work order.'}, status: 422
  end

  def staging_quantity
    params[:quantity].to_i > 0 ? params[:quantity].to_i : @location_item.sellable_quantity
  end

  def location_removal_request
    @location.update(removal_action: true)
    render json: {success: true, message: 'Request sent successfully.'}
  end

  def un_assing_location
    @location.update(user_id: nil)
    @location.storage_invoice_line_items.update_all(in_use: false)
    @location.location_histories.where(end_time: nil).update_all(end_time: Time.current)
    render json: {success: true, message: 'Location un-assigned successfully.'}
  end

  def request_location_un_assign

  end

  def check_sku
    seller_sku = @location_item.storeditem.seller_sku
    user = @location_item.storeditem.seller_sku.user
    sku = GenerateTestShipmentPlanService.new(user, seller_sku, 1).generate_shipment_plan
    if sku.try(:sku_status)&.include?("GetPrepInstructionsForSKU")
      update_prepinstructions(sku.id)
      GenerateTestShipmentPlanService.new(user, seller_sku, 1).generate_shipment_plan
    end
    render json: {success: true, message: "Sku Status refreshed Successfully!", location_item: @location_item.reload}, status: 200
  end

  private

  def map_filters(filters_hash)
    return if filters_hash.blank? || filters_hash[:filters].blank?
    filters_hash[:filters].each do |filter|
      case filter[:field]
      when "keyword"
        @search = filter[:value]
      when "user_id"
        @user_id = filter[:value]
      when "location_id"
        @location_id = filter[:value]
      when "warehouse_id"
        @warehouse_id = filter[:value]
      when "vendor_id"
        @vendor_id = filter[:value]
      when "gated"
        @gated = filter[:value]
      end
    end
  end

  def check_quantity
    @location = Location.find(params[:id])
    quantity = (@location.location_items.without_work_order.pluck('SUM(COALESCE(sellable_quantity, 0) + COALESCE(unsellable_quantity, 0))')).first
    ((render json: {success: false, message: 'Location can not be un-assigned. It contains items.'}, status: 422);return) if quantity > 0
  end

  def validate_quantity
    ((render json: {success: false, message: 'The quantity you want to ship should be less than or equal to sellable quantity!'}, status: 422);return) if params[:quantity].to_i > @location_item.sellable_quantity
  end

  def vendorasin
    asin = Vendorasin.find_by(asin: params[:new_asin])
    if asin.blank?
      asin = Vendorasin.create(asin: params[:new_asin], fetched: 0, marketplace_id: 'ATVPDKIKX0DER')
    end
    asin
  end

  def set_location_item
    @location_item = LocationItem.find(params[:id])
  end

  def check_location_availability
    @location = Location.find_by(pallet: location_params["pallet"], row: location_params["row"], warehouse_id: @warehouse.id)
    ((render json: {success: false, message: 'Location is already in use by other user!'}, status: 422);return) if @location && @location.user_id && @location.user_id != @user.id
  end

  def update_log_history
    if @location.location_items.without_work_order.sum(:quantity) < 1
      lh = @location.location_histories.find_by(user_id: @user.id, warehouse_id: @warehouse.id)
      lh.update(end_time: Time.now) if lh.present?
    end
  end

  def assign_location
    @location = Location.find_or_create_by(pallet: location_params["pallet"], row: location_params["row"], warehouse_id: @warehouse.id)
    @location.update(user_id: @user.id)
    @user.location_histories.where(warehouse_id: @warehouse.id, location_id: @location.id).where.not(end_time: nil).first_or_create
  end

  def set_user
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if [location_params["user_id"]].any?(&:blank?)
    @user = User.find(location_params["user_id"])
    @warehouse = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
  end

  def setup_user
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if [params[:user_id]].any?(&:blank?)
    @user = User.find_by_id(params[:user_id])
  end

  def validate_new_sku
    @vendorasin = Vendorasin.find_by(asin: params[:new_asin])
    user = @location_item.user
    @seller_sku = user.seller_skus.find_by_sku(params[:new_sku])
    ((render json: {success: false, message: "The provided sku is already exist, please provide a new sku or leave this field blank to auto generate!"}, status: 422);return) if (@seller_sku.present?) && (@vendorasin.blank?)
    ((render json: {success: false, message: "The provided sku is already exist, please provide a new sku or leave this field blank to auto generate!"}, status: 422);return) if (@seller_sku.present?) && (@vendorasin.seller_skus.find_by_sku(params[:new_sku]).blank?)

  ((render json: {success: false, message: "Jobs for this Sku already Added!"}, status: 422);return) if params[:new_sku].present? && user.location_items.without_work_order.where(relist_sku: params[:new_sku]).present?
  end

  def validate_asin
    ((render json: {success: false, message: "Missing Parameter!"}, status: 422);return) if params[:new_asin].blank?
    user = @location_item.user
    response = user.set_client.get_matching_product_for_id(ENV['MARKETPLACE_ID'], 'ASIN', params[:new_asin]).parse
    ((render json: {success: false, message: response["Error"]["Message"]}, status: 422);return) if response && (response["Error"]) && (response["Error"]["Message"].include? 'Invalid ASIN')
  end

  def location_params
    JSON.parse(params[:location])
  end

end
