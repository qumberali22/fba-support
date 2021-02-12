class Api::V2::VendorItemsController < ActionController::API
  before_action :authenticate_user!
  before_action :validate_dimensions, only: [:dimensions]
  impersonates :user

  def index
    @vendor_items = current_user.vendoritems.joins(:vendorasin)
    filter_records
    sort_vendor_items
    total_records = @vendor_items.count
    @vendor_items = @vendor_items.page(params[:filters_hash][:pageNumber] || 1).per(params[:filters_hash][:limit] || 10)
    render json: {vendor_items: @vendor_items, total_records: total_records}
  end

  def wipe_clean
    vendor = Vendor.find_by(id: params[:id])
    all_items = vendor.vendoritems
    items_with_pending_pos = all_items.joins(:pending_pos).ids.uniq
    items_with_pos = all_items.joins(:po).ids.uniq
    items_with_outbound_shipments = all_items.joins(:outbound_shipments).ids.uniq
    vendor.vendoritems.where.not(id: [items_with_pending_pos, items_with_pos, items_with_outbound_shipments].flatten).destroy_all
    render json: { success: true,
                   message: "Data wiped clean for vendor #{vendor.name} successfully!"}
  end

  def profitable
    if params[:id].nil?
      render json: {
        code: 404,
        message: "Please select vendor first"
      }
      return
    end
    @vendoritems = Vendoritem.where(vendor_id: params[:id]).profitable
    count = @vendoritems.count
    avg_profit = 0
    avg_margin = 0;
    if count > 0
      avg_profit = @vendoritems.includes(:vendorasin, :seller_sku).sum(&:profit) / count
      avg_margin = @vendoritems.includes(:vendorasin, :seller_sku).sum(&:margin) / count
    end
    render json: {profitable_rows: count, average_profit: avg_profit, average_margin: avg_margin}
  end

  def update_columns
    vendor_item = Vendoritem.find_by(id: params[:vendorItemId])
    column_name = params[:field]
    model =  if column_name.split(".").count == 1
               "Vendoritem".constantize
             else
               column_name.split(".").first.capitalize.singularize.constantize
             end
    column_to_be_updated = column_name.split(".").last.downcase
    obj = if model == Vendorasin
            vendor_item.vendorasin
          else
            vendor_item
          end
    obj.update(column_to_be_updated => params[:value])
    render json: {
      success: true,
      vendor_item: vendor_item
    }
  end

  def dimensions
    user = @vendoritem.seller_sku.user
    @vendoritem.vendorasin.update(dm_status: "Pending")
    # DimensionFeedWorker.perform_async(user.id, @vendoritem.id, @package_dmsn.to_json, @item_dmsn.to_json)
    render json: {success: true, message: 'Job Added Successfully!'}, status: 200
  end

  private

  def filter_records
    params[:filters_hash] = "{}" unless params[:filters_hash]
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0

    format_filters

    filters.each do |filter|
      @vendor_items = @vendor_items.where('lower(vendorasins.asin) LIKE :search_term OR lower(vendorasins.upc) LIKE :search_term OR lower(vendortitle) LIKE :search_term OR lower(vendoritems.upc) LIKE :search_term', search_term: "%#{filter[:value].downcase}%") if filter[:field] == "search_term" and filter[:value].present?
      @vendor_items = @vendor_items.where(vendor_id: filter[:value]) if filter[:field] == "vendor_id" and filter[:value].present?
      @vendor_items = @vendor_items.where("vendorasins.salesrank #{filter[:operator]} #{filter[:value]}") if filter[:field].include?("salesrank") and filter[:value].present? and filter[:operator].present?
      @vendor_items = @vendor_items.where("(vendorasins.buyboxprice - cost * packcount - vendorasins.fbafee) #{filter[:operator]} #{filter[:value]}") if filter[:field].include?("profit") and filter[:value].present? and filter[:operator].present?
      @vendor_items = @vendor_items.where("(vendorasins.buyboxprice - cost * packcount - vendorasins.fbafee) / cost * 100 #{filter[:operator]} #{filter[:value]}") if filter[:field].include?("margin") and filter[:value].present? and filter[:operator].present?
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

  def sort_vendor_items
    sortOptions = params[:filters_hash][:sortOptions] || {};
    return if sortOptions.length <= 0

    order_string = FiltersService.get_order_string_for_vendor_items sortOptions

    if order_string != ''
      @vendor_items = @vendor_items.order(order_string)
    end
  end

  def validate_dimensions
    @vendoritem = Vendoritem.find_by_id(params[:id])
    ((render json: {success: false, message: 'Invalid Item!'}, status: 422);return) unless @vendoritem
    @package_dmsn = params[:package_dimensions]
    @item_dmsn = params[:item_dimensions]
    package_params = (@package_dmsn.present?) ? [@package_dmsn[:width], @package_dmsn[:height], @package_dmsn[:length], @package_dmsn[:weight]].any?(&:blank?) : false
    items_params = (@item_dmsn.present?) ? [@item_dmsn[:width], @item_dmsn[:height], @item_dmsn[:length], @item_dmsn[:weight]].any?(&:blank?) : true
    ((render json: {success: false, message: 'Missing Parameter!'}, status: 422);return) if package_params || items_params
  end

end
