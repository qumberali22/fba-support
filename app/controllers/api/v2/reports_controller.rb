class Api::V2::ReportsController < ApplicationController

  def sales
    puts params[:startDate] , 'start data'
    puts params[:endDate] , 'start data'
    params = {
      # startDate: "01/07/2019",
      # endDate: "30/07/2019",
      filterType: "Daily"
    }
    begin
      start_date = Date.strptime(params[:startDate], '%d/%m/%Y')
      end_date = Date.strptime(params[:endDate], '%d/%m/%Y')

      @inventories = current_user.seller_skus.valid.sold_between(start_date, end_date)
      financial_data = FinancialsDatum.where(sku: @inventories.map(&:sku))
      graph_data = GraphDataService.generate(@inventories, financial_data, start_date, end_date)

      render json: {
        status: 200,
        range: {
          start_date: start_date,
          end_date: end_date
        },
        data: {
          aggregate_data: {
            total_orders: @inventories.count('mws_order_items.id'),
            total_units_sold: @inventories.sum('mws_order_items.quantity'),
            total_sale_amount: @inventories.sum('mws_order_items.item_price * mws_order_items.quantity').to_f,
            total_sale_cost_price: @inventories.sold_items_cost.to_f,
            total_amazon_fee: financial_data.sum('total_amazon_fee'),
            total_taxes: financial_data.sum('total_taxes'),
            total_promotions: financial_data.sum('total_promotions'),
            total_other_finances: financial_data.sum('total_other_finances'),
            total_gross_profit: @inventories.total_gross_profit_between(start_date, end_date),
            total_net_profit: @inventories.total_net_profit_between(financial_data, start_date, end_date)
          },
          graph_data: graph_data
        }
      }
    rescue => e
      render json: {status: 404, error: "Unexpected Error, Please try again! #{e}"}
    end
  end

  def products
    params = {
      start_date: "01/06/2019",
      end_date: "31/07/2019"
    }
    start_date = Date.strptime(params[:start_date], '%d/%m/%Y')
    end_date = Date.strptime(params[:end_date], '%d/%m/%Y')
    @inventories = current_user.seller_skus.valid.sold_between(start_date, end_date)
    render json: {
      products: @inventories.page(params[:page] || 1)
                            .per(params[:per] || 10)
                            .as_json(start_date: start_date, end_date: end_date)
    }
  end
end
