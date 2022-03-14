class Api::V2::FbaRemovalOrdersController < ActionController::API
  before_action :authenticate_user!
  before_action :set_fba_removal_order, only: [:update, :relist, :add_to_po]
  before_action :validate_new_sku, only: [:relist]
  before_action :validate_asin, only: [:relist]
  before_action :set_vendor, only: [:relist, :add_to_po]
  impersonates :user

  def index
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = FiltersService.generate_query(params[:filters_hash])

    fba_removal_orders = current_user.fba_fulfillment_removal_order_details.where(query).page(params[:page_num] || 1).per(params[:per_page] || 10)

    render json: {
      fba_removal_orders: fba_removal_orders.as_json(current_user: current_user),
      total_records: current_user.fba_fulfillment_removal_order_details.where(query).count
    }
  end

  def fulfilled
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = FiltersService.generate_query(params[:filters_hash])

    fba_removal_orders = FbaFulfillmentRemovalOrderDetail.where(fulfilled: true).where(query).page(params[:page_num] || 1).per(params[:per_page] || 10)

    render json: {
      fba_removal_orders: fba_removal_orders.as_json(current_user: current_user),
      total_records: current_user.fba_fulfillment_removal_order_details.where(fulfilled: true).where(query).count
    }
  end

  def relist
    @vendor.update(vendor_category_id: @vendor_category.id)
    vendoritem = @vendor.vendoritems.where(vendorasin_id: vendorasin.id, marketplace_id: 'ATVPDKIKX0DER').first_or_create
    vendoritem.update(packcount: vendorasin.packagequantity, asin: vendorasin.asin, vendortitle: vendorasin.name)
    @fba_removal_order.update(relist_status: 'Pending')

    @fba_removal_order.update(relist_asin: params[:new_asin], relist_sku: params[:new_sku])
    ReListSkuWorker.perform_async(@fba_removal_order.id, vendorasin.id, vendoritem.id, params[:new_sku])
    render json: {success: true, message: "ReList Job Added Successfully!"}, status: 200
  end

  def update
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if params[:inventory_action].blank?
    ((render json: {success: false, message: 'Invalid inventory action!'}, status: 422);return) unless FbaFulfillmentRemovalOrderDetail::INVENTORY_ACTIONS.include? params[:inventory_action]
    @fba_removal_order.update(inventory_action: params[:inventory_action])
    render json: {
      fba_removal_order: @fba_removal_order.as_json(current_user: current_user)
    }
  end

  def add_to_po
    ((render json: {success: false, message: "Removal order doesn't attach to any relist asin: #{@fba_removal_order.relist_asin}"}, status: 422);return) if @fba_removal_order.relist_asin.blank?
    v_asin = Vendorasin.find_by_asin(@fba_removal_order.relist_asin)
    ((render json: {success: false, message: "Cannot find any asin of value: #{@fba_removal_order.relist_asin}"}, status: 422);return) if v_asin.blank?

    vendoritem = @vendor.vendoritems.find_by_vendorasin_id(v_asin.id)
    ((render json: {success: false, message: "Cannot find any item with id: #{vendoritem.id}"}, status: 422);return) if vendoritem.blank?
    quantity = @fba_removal_order.fba_removal_shipments(current_user).sum(:sellable_quantity)

    purchase_order = Po.find_or_create_by(vendoritem_id: vendoritem.id)
    purchase_order.update(order_quantity: quantity)

    render json: {success: true, message: "Item has been successfully added to PO."}, status: 200
  end

  private

  def set_vendor
    @vendor_category = VendorCategory.where(name: 'Removal').first_or_create
    @vendor = current_user.vendors.where(name: 'Removal Order').first_or_create
  end

  def set_fba_removal_order
    @fba_removal_order = FbaFulfillmentRemovalOrderDetail.find(params[:id])
  end

  def validate_new_sku
    ((render json: {success: false, message: "The provided sku is already exist, please provide a new sku or leave this field blank to auto generate"}, status: 422);return) if current_user.seller_skus.find_by_sku(params[:new_sku]).present?
    current_user.seller_skus.find_or_create_by(sku: params[:new_sku]) if params[:new_sku].present?

  end

  def vendorasin
    Vendorasin.where(asin: params[:new_asin], marketplace_id: 'ATVPDKIKX0DER').first_or_create
  end

  def validate_asin
    ((render json: {success: false, message: "Missing Parameter!"}, status: 422);return) if params[:new_asin].blank?
    response  = current_user.set_client.get_matching_product_for_id(ENV['MARKETPLACE_ID'], 'ASIN', params[:new_asin]).parse
    ((render json: {success: false, message: response["Error"]["Message"]}, status: 422);return) if response && (response["Error"]) && (response["Error"]["Message"].include? 'Invalid ASIN')
  end

end
