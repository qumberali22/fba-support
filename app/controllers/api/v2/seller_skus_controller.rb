class Api::V2::SellerSkusController < ApplicationController

  def index
    set_params
    @all_skus = current_user.seller_skus
    @inventories = current_user.seller_skus.joins(:vendorasin)
    filter_records
    order_handling_total = @all_skus.sum(:expected_order_handling_fee)
    weight_handling_total = @all_skus.sum(:expected_weight_handling_fee)
    break_even = @all_skus.map(&:break_even).sum.round(2)
    pick_pack = @all_skus.sum(:expected_pick_pack_fee).round(2)
    referral_fee = @all_skus.sum(:expected_referral_fee).round(2)
    net = @all_skus.map(&:net).sum.round(2)
    margin = @all_skus.map(&:margin).sum.round(2)
    cogs = @all_skus.map(&:sku_cost).sum.round(2)
    total_records = @inventories.count
    @inventories = @inventories.page(params[:filters_hash][:skip] || 1).per(params[:filters_hash][:limit] || 10)
    render json: {
                          data_hash: {
                                     total_records: total_records,
                                     inventories: @inventories.as_json(days_of_sale: params[:filters_hash][:days_of_sale]),
                                     order_handling_total: order_handling_total,
                                     weight_handling_total: weight_handling_total,
                                     break_even: break_even,
                                     pick_pack: pick_pack,
                                     referral_fee: referral_fee,
                                     net_total: net,
                                     margin: margin,
                                     cogs: cogs
                          }
    }
  end

  def filter_records
    return if params[:filters_hash][:filters].count == 0
    format_filters
    params[:filters_hash][:filters].each do |filter|
      @inventories = @inventories.where('lower(Vendorasins.asin) LIKE :search_term OR lower(item_name) LIKE :search_term OR lower(fnsku) LIKE :search_term OR lower(sku) LIKE :search_term', search_term: "%#{filter[:value].downcase}%") if filter[:field] == "keyword" and filter[:value].present?
      @inventories = @inventories.where(sku_status: filter[:value]) if filter[:field] == "status" and filter[:value].present?
      @inventories = @inventories.where(item_condition: filter[:value]) if filter[:field] == "condition" and filter[:value].present?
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
                              sortOptions: { sku: 1 }
                            }
  end

end
