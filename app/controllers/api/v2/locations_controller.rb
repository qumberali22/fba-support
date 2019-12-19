class Api::V2::LocationsController < ActionController::API
  before_action :set_user, only: [:create, :update, :remove_items]
  before_action :check_authorise_user, only: [:stored_items, :create, :update, :remove_items]
  before_action :check_location_availability, only: [:create]
  after_action :update_log_history, only: [:remove_items]
  before_action :set_removal_vendor, only: [:relist]
  before_action :set_location_item, only: [:relist]
  before_action :validate_new_sku, only: [:relist]
  before_action :validate_asin, only: [:relist]


  def stored_items_by_user
    location_items = current_user.location_items
    render json: location_items.to_json, status: 200
  end

  def stored_items
    location_items = LocationItem.all
    render json: location_items.to_json, status: 200
  end

  def create
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if [location_params[:pallet], location_params[:row]].any?(&:blank?)
    assign_location
    @location.add_items(location_params[:location_items])
    render json: {success: true, message: 'Items added successfully!'}, status: 200
  end

  def update
    Location.find(params[:id]).add_items(location_params[:location_items])
    render json: {success: true, message: 'Item Updated successfully!'}, status: 200
  end

  def remove_items
    @location = Location.find(params[:id])
    @location.remove_items_from_location(location_params[:location_items])
    render json: {success: true, message: 'Item Removed from location successfully!'}, status: 200
  end

  def relist
    @vendor.update(vendor_category_id: @vendor_category.id)
    vendoritem = @vendor.vendoritems.where(vendorasin_id: vendorasin.id).first_or_create
    item_sku = current_user.seller_skus.find_by(sku: params[:new_sku])
    vendoritem.update(packcount: vendorasin.packagequantity, asin: vendorasin.asin, vendortitle: vendorasin.name, seller_sku_id: item_sku.try(:id))

    @location_item.update(relist_status: 'Pending', relist_message: nil)

    if vendoritem.seller_sku_id.present?
      @location_item.update(relist_asin: params[:new_asin], relist_sku: item_sku.sku, relist_status: 'Completed', relist_message: "Completed Successfully!")

      @location_item.auto_add_to_po(vendoritem)
    else
      @location_item.update(relist_asin: params[:new_asin], relist_sku: params[:new_sku])
      if Rails.env.production? || Rails.env.staging?
        ReListSkuWorker.perform_async('LocationItem', @location_item.id, vendorasin.id, vendoritem.id, params[:new_sku])
      end
    end

    render json: {success: true, message: "ReList Job Added Successfully!"}, status: 200
  end

  private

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
    @location = Location.find_by(pallet: location_params[:pallet], row: location_params[:row])
    ((render json: {success: false, message: 'Location is already in use bu other user!'}, status: 401);return) if @location && @location.user_id && @location.user_id != @user.id
  end

  def update_log_history
    if @location.location_items.sum(:quantity) < 1
      lh = @location.location_histories.find_by(user_id: @user.id)
      lh.update(end_time: Time.now) if lh.present?
    end
  end

  def assign_location
    @location = Location.find_by(pallet: location_params[:pallet], row: location_params[:row])
    if @location.blank?
      @location = @user.locations.create(pallet: location_params[:pallet], row: location_params[:row])
      @user.location_histories.create(location_id: @location.id, start_time: Time.now)
    else
      @location.update(user_id: @user.id)
    end
  end

  def set_user
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if [location_params[:user_id], location_params[:location_items]].any?(&:blank?)
    @user = User.find(location_params[:user_id])
  end

  def validate_new_sku
    ((render json: {success: false, message: "The provided sku is already exist, please provide a new sku or leave this field blank to auto generate"}, status: 422);return) if current_user.seller_skus.find_by_sku(params[:new_sku]).present?
    current_user.seller_skus.find_or_create_by(sku: params[:new_sku]) if params[:new_sku].present?
  end

  def set_removal_vendor
    @vendor_category = VendorCategory.where(name: 'Removal').first_or_create
    @vendor = current_user.vendors.where(name: 'Removal Order').first_or_create
  end

  def validate_asin
    ((render json: {success: false, message: "Missing Parameter!"}, status: 422);return) if params[:new_asin].blank?
    response  = current_user.set_client.get_matching_product_for_id(ENV['MARKETPLACE_ID'], 'ASIN', params[:new_asin]).parse
    ((render json: {success: false, message: response["Error"]["Message"]}, status: 422);return) if response && (response["Error"]) && (response["Error"]["Message"].include? 'Invalid ASIN')
  end

  def location_params
    params[:location] = JSON.parse(params[:location])
    params.require(:location)

    # params.require(:location).permit(
    #   :pallet,
    #   :row,
    #   :user_id,
    #   location_items_attributes: [:id,
    #     :storeditem_id,
    #     :quantity,
    #     :_destroy
    #   ]
    # )
  end

end
