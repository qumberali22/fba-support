class Api::V2::SellerSkusController < ApplicationController
  before_action :authenticate_user!
  skip_before_action :check_basic_plan, only: :vendors

  def index
    set_inventories current_user
  end

  def show
    seller_sku = current_user.seller_skus.find_by(id: params[:id])
    render json: {
      seller_sku: seller_sku.as_json,
      success: true
    }
  end

  def update
    seller_sku = current_user.seller_skus.find_by(id: params[:id])
    if seller_sku.present?
      seller_sku.update(seller_sku_params)
      render json: {
        seller_sku: seller_sku,
        status: 200
      }
    else
      render json: {
        message: "SKU not found! Please try again later!",
        status: 404
      }
    end
  end

  def aggregate_records
    ids = []
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    if params[:inventory_of] == "Affiliates" && user.is_affiliate_manager
      ids = user.affiliates.ids
      @inventories = SellerSku.where(user_id: ids).joins(:vendorasin)
    else
      @inventories = user.seller_skus.joins(:vendorasin)
    end

    filter_records
    sort_records

    data_hash = FiltersService.make_aggregate_records_hash(@inventories, user, ids)
    render json: data_hash
  end

  def filter_records
    return if params[:filters_hash].nil?
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0

    format_filters

    filters.each do |filter|
      @inventories = @inventories.where('lower(vendorasins.asin) LIKE :search_term OR lower(item_name) LIKE :search_term OR lower(fnsku) LIKE :search_term OR lower(sku) LIKE :search_term', search_term: "%#{filter[:value].downcase}%") if filter[:field] == "keyword" and filter[:value].present?
      @inventories = @inventories.where(status: filter[:value]) if filter[:field] == "status" and filter[:value].present?
      @inventories = @inventories.where(item_condition: filter[:value]) if filter[:field] == "item_condition" and filter[:value].present?
      @inventories = @inventories.where(cost: [0, nil]) if filter[:field] == "missing_cost" and filter[:value].present?
      @inventories = @inventories.where(stranded: filter[:value]) if filter[:field] == "stranded" and filter[:value].present?
      @inventories = @inventories.where(skip_from_calculation: filter[:value]) if filter[:field] == "skip_from_calculation" and !(filter[:value].nil?)
      @inventories = @inventories.where("quanity_to_be_expired_in_month > 0") if filter[:field] == "expire_in_month" and filter[:value]
      @inventories = @inventories.joins(vendoritems: :vendor).where(vendoritems: {vendors: {id: filter[:value]}}) if filter[:field] == "vendor_id" and filter[:value].present?
      @days_of_sale = filter[:value] if filter[:field] == "days_of_sale"
    end
  end

  def get_vendor_items
    @seller_sku = current_user.seller_skus.find_by(id: params[:id])
    if @seller_sku
      render json: {
        vendor_items: @seller_sku.vendoritems
      }
    else
      render json: {
        status: 404,
        message: "Cannot find SKU with id: #{params[:id]}"
      }
    end
  end

  def add_to_po
    vendor_item = Vendoritem.find_by(id: params[:vendor_item_id])
    if vendor_item
      purchase_order = Po.find_or_create_by(vendoritem_id: vendor_item.id)
      purchase_order.update(order_quantity: params[:quantity].to_i)
      render json: {
        status: 200,
        message: "Item #{vendor_item.title} has been successfully added to PO."
      }
    else
      render json: {
        status: 404,
        message: "Cannot find any item with id: #{params[:vendor_item_id]}"
      }
    end
  end

  def add_recent_vendor
    seller_sku = SellerSku.find_by(id: params[:id])
    if seller_sku
      vendor = Vendor.find_by(id: params[:vendor_id])
      seller_sku.update(vendor_id: vendor.id)
      response = {status: 200, message: "Vendor #{vendor.name} has been successfully added to SKU #{seller_sku.item_name}."}
    else
      response = {status: 404, message: "Cannot find any SKU with id: #{params[:id]}"}
    end
    render json: response
  end

  def vendors
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    if params[:inventory_of] == "Affiliates" && user.is_affiliate_manager
      ids = user.affiliates.ids
      user_vendors = Vendor.where(user_id: ids).includes(:warehouse_vendor)
    else
      user_vendors = user.vendors.includes(:warehouse_vendor)
    end
    render json: { status: 200, message: user_vendors.as_json }
  end

  def sync
    SyncLatestInventory.perform_async(current_user.id)
    render json: {
      status: 200, message: "Start synching the inventory"
    }
  end

  def for_profit_calculation
    if (current_user.admin? || current_user.is_affiliate_manager)
      user = User.find_by(id: params[:user_id])
      set_inventories user, true
    else
      render json: { success: false, message: "You are not allowed to do this action"}, status: 401
    end
  end

  def skip_from_calculation
    user = User.find(params[:user_id])
    seller_skus = user.seller_skus.where(id: params[:seller_sku_ids])
    seller_skus.update_all(skip_from_calculation: params[:skip_from_calculation])
    render json: {success: true, seller_skus: seller_skus}, status: 200
  end

  def inventories_stats
    user = User.find_by(id: params[:user_id])

    if user.blank?
      render json: { status: 404, error: 'User not found' }
    elsif current_user.present? && (current_user.admin? || current_user.id == user.affiliate_manager_id || current_user.is_owner?)
      render json: { status: 200, data: InventoryStatsGenerator.call(user: user) }
    else
      render json: { status: 401, error: 'You are not authorized to perform this action' }
    end
  end

  def fulfillments
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    seller_sku = user.seller_skus.find_by(id: params[:id])
    ((render json: { success: true, error: 'Not Found!' }, status: 404);return) if seller_sku.blank?
    ((render json: {fulfillments: [] }, status: 200);return) unless seller_sku.work_orders.where.not(expired_date: nil).present?
    products = []
    work_orders = seller_sku.work_orders.where(workable_type: "PendingPo").order("created_at asc")
    ((render json: {fulfillments: []}, status: 200);return) if work_orders.blank?
    first_received_date = work_orders.pluck(:created_at).first
    mws_order_items = seller_sku.user.mws_orders.joins(mws_order_items: :seller_sku).where(FiltersService.purchase_date_query_string(first_received_date, Time.now)).valid.where(sales_channel: "Amazon.com").where(mws_order_items: {seller_sku_id: seller_sku.id})
    units_sold = mws_order_items.sum("mws_order_items.quantity")
    work_orders.each do |work_order|
      pending_po = work_order.workable
      units_sold -= work_order.in_shipment_quantity.to_i
      units_by_worker_order = (units_sold > 0) ? work_order.in_shipment_quantity : 0
      po_name = pending_po.pending_po_index.po_code || pending_po.pending_po_index.po_name
      products << {date: work_order.created_at, po_name: po_name, received: work_order.received_quantity, ordererd: pending_po.order_quantity, shipped: work_order.in_shipment_quantity, reimbursed: pending_po.reimbursed, sold: units_by_worker_order, expiry_date: work_order.expired_date}
    end
    render json: {fulfillments: products }, status: 200
  end


  private

  def sort_records
    return if params[:filters_hash].nil?
    sortOptions = params[:filters_hash][:sortOptions] || {};
    return if sortOptions.length <= 0

    order_string = FiltersService.get_order_string sortOptions, @days_of_sale

    if order_string != ''
      @inventories = @inventories.order(order_string)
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

  def set_params
    params[:filters_hash] = { pageNumber: 1, limit: 10, days_of_sale: 10,
                              filters: [
                                        { field: 'keyword', operator: 'contains', value: "s" },
                                        { field: 'status', operator: 'in', value: [""] },
                                        { field: 'condition', operator: 'in', value: "2" }
                                        ],
                              sortOptions: { sku: "desc" }
                            }
  end

  def seller_sku_params
    params[:seller_sku] = JSON.parse(params[:seller_sku])
    params.require(:seller_sku).permit(:cost, :min_price, :max_price, :pack_count)
  end

  def set_inventories user, for_profit_calculation=false
    user = user.warehouse_worker? ? user.warehouse_manager : user
    ids = []
    if params[:inventory_of] == "Affiliates" && user.is_affiliate_manager
      ids = user.affiliates.ids
      @inventories = for_profit_calculation ? SellerSku.where(user_id: ids).joins(:vendorasin) : SellerSku.where(user_id: ids).valid.joins(:vendorasin)
    else
      @inventories = for_profit_calculation ? user.seller_skus.joins(:vendorasin) : user.seller_skus.valid.joins(:vendorasin)
    end

    filter_records
    sort_records

    total_records = @inventories.count
    @inventories = @inventories.page(params[:filters_hash][:pageNumber] || 1).per(params[:filters_hash][:limit] || 10)
    render json: {
                 total: total_records,
                 items: @inventories.as_json({days_of_sale: @days_of_sale, ids: ids}),
                 last_sync_at: user.last_report_ran_at
    }
  end

end
