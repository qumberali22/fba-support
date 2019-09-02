class Api::V2::ReportsController < ApplicationController
  def index
    render json: {status: 200, data: {data: {data: {data: {data: {data: "data"}}}}}}
  end

  def sales
    @inventories = current_user.seller_skus.valid.joins(mws_order_items: :mws_order).where(mws_order_items: {mws_orders: {purchase_date: (Date.today - 47.days)..(Date.today)}})
    financial_data = FinancialsDatum.where(sku: @inventories.map(&:sku))
    render json: {
      status: 200,
      data: {
        aggregate_data: {
          total_orders: @inventories.count('mws_order_items.id'),
          total_units_sold: @inventories.sum('mws_order_items.quantity'),
          total_sale_amount: @inventories.sum('mws_order_items.item_price').to_f,
          total_sale_cost_price: @inventories.sum('mws_order_items.quantity * cost').to_f,
          total_amazon_fee: financial_data.sum('total_amazon_fee'),
          total_taxes: financial_data.sum('total_taxes'),
          total_promotions: financial_data.sum('total_promotions'),
          total_other_finances: financial_data.sum('total_other_finances'),
          total_gross_profit: 0,
          total_net_profit: 0
        },
        graph_data: {
          total_orders: [
            ["time", 12]
          ],
          total_units_sold: [
            ["time", 12]
          ],
          total_sale_amount: [
            ["time", 12]
          ]
        }
      },
      products_data: {
        products: @inventories.limit(10).as_json
      }
    }
  end
end
