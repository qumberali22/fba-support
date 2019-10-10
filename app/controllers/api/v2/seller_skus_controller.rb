class Api::V2::SellerSkusController < ApplicationController

  def index
    # set_params
    @inventories = current_user.seller_skus.valid.joins(:vendorasin)
    filter_records
    sort_records

    total_records = @inventories.count
    @inventories = @inventories.page(params[:filters_hash][:pageNumber] || 1).per(params[:filters_hash][:limit] || 10)
    render json: {
                 total: total_records,
                 items: @inventories.as_json(days_of_sale: @days_of_sale)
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
    @inventories = current_user.seller_skus.valid.joins(:vendorasin)
    filter_records
    sort_records

    last1daysales = @inventories.sum(:last1daysales)
    last7daysales = @inventories.sum(:last7daysales)
    last30daysales = @inventories.sum(:last30daysales)
    last60daysales = @inventories.sum(:last60daysales)
    last90daysales = @inventories.sum(:last90daysales)
    last360daysales = @inventories.sum(:last360daysales)

    order_items = MwsOrderItem.where(sku: @inventories.map(&:sku))

    last1dayincome = order_items.records_within(1).sum(:item_price).to_f
    last7dayincome = order_items.records_within(7).sum(:item_price).to_f
    last30dayincome = order_items.records_within(30).sum(:item_price).to_f
    last60dayincome = order_items.records_within(60).sum(:item_price).to_f
    last90dayincome = order_items.records_within(90).sum(:item_price).to_f
    last360dayincome = order_items.records_within(360).sum(:item_price).to_f

    render json: {
                 sales_data: {
                   last1daysales:   last1daysales,
                   last7daysales:   last7daysales,
                   last30daysales:  last30daysales,
                   last60daysales:  last60daysales,
                   last90daysales:  last90daysales,
                   last360daysales: last360daysales,
                 },
                 income_data: {
                   last1dayincome:   last1dayincome,
                   last7dayincome:   last7dayincome,
                   last30dayincome:  last30dayincome,
                   last60dayincome:  last60dayincome,
                   last90dayincome:  last90dayincome,
                   last360dayincome: last360dayincome
                 }

    }
  end

  def filter_records
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0

    format_filters

    filters.each do |filter|
      @inventories = @inventories.where('lower(vendorasins.asin) LIKE :search_term OR lower(item_name) LIKE :search_term OR lower(fnsku) LIKE :search_term OR lower(sku) LIKE :search_term', search_term: "%#{filter[:value].downcase}%") if filter[:field] == "keyword" and filter[:value].present?
      @inventories = @inventories.where(status: filter[:value]) if filter[:field] == "status" and filter[:value].present?
      @inventories = @inventories.where(item_condition: filter[:value]) if filter[:field] == "item_condition" and filter[:value].present?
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
    render json: {status: 200, message: current_user.vendors.as_json}
  end

  def sync_seller_skus
    SyncLatestInventory.perform_async(current_user.id)
    render json: {
      status: 200, message: "Start synching the inventory"
    }
  end

  private

  def sort_records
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
    params.require(:seller_sku).permit(:cost, :min_price, :max_price)
  end

end
