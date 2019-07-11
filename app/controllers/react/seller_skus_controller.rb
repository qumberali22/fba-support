class React::SellerSkusController < ApplicationController
  layout "hello_world"

  def index
    inventories = current_user.seller_skus.joins(:vendorasin).limit(100)
    order_handling_total = inventories.sum(:expected_order_handling_fee)
    weight_handling_total = inventories.sum(:expected_weight_handling_fee)
    break_even = inventories.map(&:break_even).sum.round(2)
    pick_pack = inventories.sum(:expected_pick_pack_fee).round(2)
    referral_fee = inventories.sum(:expected_referral_fee).round(2)
    net = inventories.map(&:net).sum.round(2)
    margin = inventories.map(&:margin).sum.round(2)
    cogs = inventories.map(&:sku_cost).sum.round(2)
    @seller_sku_props = {
                          data_hash: {
                                     inventories: inventories.as_json,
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

  def info
    inventories = current_user.seller_skus.joins(:vendorasin).limit(100)
    order_handling_total = inventories.sum(:expected_order_handling_fee)
    weight_handling_total = inventories.sum(:expected_weight_handling_fee)
    break_even = inventories.map(&:break_even).sum.round(2)
    pick_pack = inventories.sum(:expected_pick_pack_fee).round(2)
    referral_fee = inventories.sum(:expected_referral_fee).round(2)
    net = inventories.map(&:net).sum.round(2)
    margin = inventories.map(&:margin).sum.round(2)
    cogs = inventories.map(&:sku_cost).sum.round(2)
    render json: {
                          data_hash: {
                                     inventories: inventories.as_json,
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
end
