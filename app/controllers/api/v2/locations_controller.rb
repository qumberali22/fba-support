class Api::V2::LocationsController < ActionController::API
  before_action :authenticate_user!
  before_action :set_user, only: [:create, :update, :remove_items]
  before_action :setup_user, only: [:add_items_to_storage]
  before_action :check_authorise_user, only: [:stored_items, :create, :update, :remove_items, :index, :users, :un_assing_location, :add_items_to_storage]
  before_action :check_location_availability, only: [:create]
  after_action  :update_log_history, only: [:remove_items]
  before_action :set_location_item, only: [:relist, :add_to_po, :generate_work_order]
  before_action :validate_quantity, only: [:relist, :add_to_po, :generate_work_order]
  before_action :validate_new_sku, only: [:relist]
  before_action :validate_asin, only: [:relist]
  before_action :check_quantity, only: [:location_removal_request, :un_assing_location]
  impersonates :user

  def index
    if params[:user_id].present?
      render json: Location.where('user_id=? OR user_id IS NULL', params[:user_id]).as_json, status: 200
    else
      render json: Location.all.as_json, status: 200
    end
  end

  def vendors
    user = User.find_by_id(params[:user_id])
    ((render json: {success: false, message: 'Invalid user id!'}, status: 422);return) if user.blank?
    render json: user.vendors, status: 200
  end

  def stored_items_by_user
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = FiltersService.generate_query(params[:filters_hash], "location_items")
    location_items = current_user.location_items.where(query).joins(storeditem: :seller_sku)
    totalRecords = location_items.count
    render json: {locations: location_items.page(params[:page_num] || 1).per(params[:per_page] || 10), totalRecords: totalRecords }, status: 200
  end

  def stored_items
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = FiltersService.generate_query(params[:filters_hash], "location_items")
    location_items = LocationItem.where(query).joins(storeditem: :seller_sku)
    totalRecords = location_items.count
    render json: {locations: location_items.page(params[:page_num] || 1).per(params[:per_page] || 10), totalRecords: totalRecords }, status: 200
  end

  def create
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if [location_params["pallet"], location_params["row"]].any?(&:blank?)
    assign_location
    render json: {success: true, message: @location.add_items(location_params["location_items"])}, status: 200
  end

  def add_items_to_storage
    @location = Location.find(params[:id])
    ((render json: {success: false, message: 'Location is already in use by other user!'}, status: 422);return) if @location && @location.user_id && @location.user_id != @user.id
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
    render json: {success: true, message: @location.remove_items_from_location(location_params["location_items"])}, status: 200
  end

  def relist
    vendoritem = @location_item.storeditem
    @location_item.update(relist_asin: params[:new_asin], relist_sku: params[:new_sku])
    @location_item.update(relist_status: 'Pending', relist_message: nil)
    if Rails.env.production? || Rails.env.staging?
      ReListSkuWorker.perform_async('LocationItem', @location_item.id, vendorasin.id, vendoritem.id, params[:new_sku], true)
    end

    render json: {location_item: @location_item, success: true, message: "ReList Job Added Successfully!"}, status: 200
  end

  def users
    render json: User.joins(:locations).distinct.as_json, status: 200
  end

  def add_to_po
    ((render json: {success: false, message: 'The quantity you want to ship should be less than or equal to sellable quantity!'}, status: 422);return) unless @location_item.update_staging_quantity(staging_quantity)
    @location_item.auto_add_to_po(@location_item.storeditem)
    render json: {location_item: @location_item, success: true, message: "Item has been successfully added to PO."}, status: 200
  end

  def generate_work_order
    stag_qty = params[:quantity].to_i * params[:bundle_quantity].to_i
    ((render json: {success: false, message: 'Missing Parameter!'}, status: 422);return) if params[:bundle_quantity].blank?
    ((render json: {success: false, message: 'The quantity you want to ship should be less than or equal to sellable quantity!'}, status: 422);return) unless @location_item.update_staging_quantity(stag_qty)
    @location_item.add_to_work_order(params[:quantity].to_i, params[:bundle_quantity].to_i)
    render json: {location_item: @location_item, success: true, message: "Item has been successfully added to Work Order."}, status: 200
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

  private

  def check_quantity
    @location = Location.find(params[:id])
    quantity = (@location.location_items.pluck('SUM(COALESCE(sellable_quantity, 0) + COALESCE(unsellable_quantity, 0))')).first
    ((render json: {success: false, message: 'Location can not be un-assigned. It contains items.'}, status: 422);return) if quantity > 0
  end

  def validate_quantity
    ((render json: {success: false, message: 'The quantity you want to ship should be less than or equal to sellable quantity!'}, status: 422);return) if params[:quantity].to_i > @location_item.sellable_quantity
  end

  def vendorasin
    asin = Vendorasin.find_by(asin: params[:new_asin])
    if asin.blank?
      asin = Vendorasin.create(asin: params[:new_asin], fetched: 0)
    end
    asin
  end

  def set_location_item
    @location_item = LocationItem.find(params[:id])
  end

  def check_authorise_user
    ((render json: {success: false, message: 'User is not Authorised for this action!'}, status: 401);return) unless current_user.admin?
  end

  def check_location_availability
    @location = Location.find_by(pallet: location_params["pallet"], row: location_params["row"])
    ((render json: {success: false, message: 'Location is already in use by other user!'}, status: 422);return) if @location && @location.user_id && @location.user_id != @user.id
  end

  def update_log_history
    if @location.location_items.sum(:quantity) < 1
      lh = @location.location_histories.find_by(user_id: @user.id)
      lh.update(end_time: Time.now) if lh.present?
    end
  end

  def assign_location
    @location = Location.find_or_create_by(pallet: location_params["pallet"], row: location_params["row"])
    @location.update(user_id: @user.id)

    storage_invoice = @user.storage_invoices.where(month: I18n.l(Time.current, format: "%B"), year: I18n.l(Time.current, format: "%Y")).first_or_create
    storage_invoice.update(
      name: "Storage Invoice - #{@user.full_name} - #{storage_invoice.month}/#{storage_invoice.year}",
      status: "Open"
    )
    return unless location_params["location_items"].present?

    if storage_invoice.storage_invoice_line_items.where(location_id: @location.id, in_use: true).blank?
      storage_invoice.locations << @location
    end
    @user.location_histories.where(location_id: @location.id).where.not(end_time: nil).first_or_create
  end

  def set_user
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if [location_params["user_id"]].any?(&:blank?)
    @user = User.find(location_params["user_id"])
  end

  def setup_user
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if [params[:user_id]].any?(&:blank?)
    @user = User.find(params[:user_id])
  end

  def validate_new_sku
    ((render json: {success: false, message: "The provided sku is already exist, please provide a new sku or leave this field blank to auto generate"}, status: 422);return) if current_user.seller_skus.find_by_sku(params[:new_sku]).present?
    ((render json: {success: false, message: "Jobs for this Sku already Added!"}, status: 422);return) if current_user.location_items.where(relist_sku: params[:new_sku]).present?
  end

  def validate_asin
    ((render json: {success: false, message: "Missing Parameter!"}, status: 422);return) if params[:new_asin].blank?
    response = current_user.set_client.get_matching_product_for_id(ENV['MARKETPLACE_ID'], 'ASIN', params[:new_asin]).parse
    ((render json: {success: false, message: response["Error"]["Message"]}, status: 422);return) if response && (response["Error"]) && (response["Error"]["Message"].include? 'Invalid ASIN')
  end

  def location_params
    JSON.parse(params[:location])
  end

end
