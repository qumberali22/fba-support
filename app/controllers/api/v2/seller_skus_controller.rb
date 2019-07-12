class Api::V2::SellerSkusController < ApplicationController

  def index
    set_params
    @inventories = current_user.seller_skus.joins(:vendorasin)
    filter_records
    @inventories = @inventories.page(params[:filters_hash][:skip] || 1).per(params[:filters_hash][:limit] || 10)
    order_handling_total = current_user.seller_skus.sum(:expected_order_handling_fee)
    weight_handling_total = current_user.seller_skus.sum(:expected_weight_handling_fee)
    break_even = current_user.seller_skus.map(&:break_even).sum.round(2)
    pick_pack = current_user.seller_skus.sum(:expected_pick_pack_fee).round(2)
    referral_fee = current_user.seller_skus.sum(:expected_referral_fee).round(2)
    net = current_user.seller_skus.map(&:net).sum.round(2)
    margin = current_user.seller_skus.map(&:margin).sum.round(2)
    cogs = current_user.seller_skus.map(&:sku_cost).sum.round(2)
    render json: {
                          data_hash: {
                                     inventories: @inventories.as_json,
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
    return if params[:filters_hash][:filters].count > 0
    params[:filters_hash][:filters].each do |filter|
      if filter[:field] == "keyword" and filter[:value].present?
        @inventories = @inventories.where('lower(Vendorasins.asin) LIKE :search_term OR lower(item_name) LIKE :search_term OR lower(fnsku) LIKE :search_term OR lower(sku) LIKE :search_term', search_term: "%#{filter[:value].downcase}%")
      end
    end
  end

  def set_params
    params[:filters_hash] = { skip: 1, limit: 10,
                              filters: [
                                        { field: 'keyword', operator: 'contains', value: 'B01B' },
                                        { field: 'status', operator: 'in', value: [] }
                                        ],
                              sortOptions: { sku: 1 }
                            }
  end

end
