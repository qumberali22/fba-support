class Api::V2::SellerSkusController < ApplicationController

  def index
    # set_params
    @all_skus = current_user.seller_skus.limit(1000) #TODO: PROBLEM TO BE FIXED WITH LARGE DATA ACCOUNTS
    @inventories = current_user.seller_skus.joins(:vendorasin)
    total = @inventories.count
    filter_records
    sort_records
    @inventories = @inventories.page(params[:filters_hash][:skip] || 1).per(params[:filters_hash][:limit] || 10)
    net = @all_skus.map(&:net).sum.round(2)
    margin = @all_skus.map(&:margin).sum.round(2)
    cogs = @all_skus.map(&:sku_cost).sum.round(2)
    total_records = @inventories.count
    @inventories = @inventories.page(params[:filters_hash][:skip] || 1).per(params[:filters_hash][:limit] || 10)
    render json: {
                         total: total,
                         items: @inventories.as_json(days_of_sale: params[:filters_hash][:days_of_sale]),
                         net_total: net,
                         margin: margin,
                         cogs: cogs
    }
  end

  def filter_records
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0

    format_filters

    filters.each do |filter|
      @inventories = @inventories.where('lower(Vendorasins.asin) LIKE :search_term OR lower(item_name) LIKE :search_term OR lower(fnsku) LIKE :search_term OR lower(sku) LIKE :search_term', search_term: "%#{filter[:value].downcase}%") if filter[:field] == "keyword" and filter[:value].present?
      @inventories = @inventories.where(sku_status: filter[:value]) if filter[:field] == "sku_status" and filter[:value].present?
      @inventories = @inventories.where(item_condition: filter[:value]) if filter[:field] == "item_condition" and filter[:value].present?
    end
  end

  def sort_records
    sortOptions = params[:filters_hash][:sortOptions] || {};
    return if sortOptions.length <= 0

    order_string = '';
    sortOptions.each do |key, value|
      order_string += "#{key} #{value.upcase}";
    end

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
    params[:filters_hash] = { skip: 1, limit: 10, days_of_sale: 10,
                              filters: [
                                        { field: 'keyword', operator: 'contains', value: "" },
                                        { field: 'status', operator: 'in', value: [""] },
                                        { field: 'condition', operator: 'in', value: "2" }
                                        ],
                              sortOptions: { sku: "desc" }
                            }
  end

end
