class Api::V2::ReportsController < ApplicationController

  def sales
    begin
      start_date = Date.strptime(params[:startDate], '%d/%m/%Y')
      end_date = Date.strptime(params[:endDate], '%d/%m/%Y')
      financial_data = current_user.financials_data.where(FiltersService.purchase_date_query_string_for_financials(start_date, end_date))

      graph_data = GraphDataService.generate(financial_data, start_date, end_date)
      render json: {
        status: 200,
        range: {
          start_date: start_date,
          end_date: end_date
        },
        data: {
          aggregate_data: {
            total_orders: financial_data.count(:total_orders),
            total_units_sold: financial_data.sum(:total_quantity),
            total_sale_amount: financial_data.sum(:total_income),
            total_sale_cost_price: financial_data.left_outer_joins(:seller_sku).sum('total_quantity * seller_skus.cost'),
            total_amazon_fee: financial_data.sum('total_amazon_fee'),
            total_taxes: financial_data.sum('total_taxes'),
            total_promotions: financial_data.sum('total_promotions'),
            total_other_finances: financial_data.sum('total_other_finances'),
            total_gross_profit: financial_data.total_gross_profit_between,
            total_net_profit: financial_data.total_net_profit_between
          },
          graph_data: graph_data,
          skus_without_cost: current_user.seller_skus.valid.where(cost: 0.0).count
        }
      }
    rescue => e
      render json: {status: 404, error: "Unexpected Error, Please try again! #{e}"}
    end
  end

  def products
    start_date = Date.strptime(params[:startDate], '%d/%m/%Y') rescue Date.today - 1.month
    end_date = Date.strptime(params[:endDate], '%d/%m/%Y') rescue Date.today

    @inventories = current_user.seller_skus.valid.joins(:financial_events).where(FiltersService.purchase_date_query_string_for_events(start_date, end_date)).uniq
    render json: {
      products: @inventories.page(params[:page] || 1)
                            .per(params[:per] || 10)
                            .as_json(start_date: start_date, end_date: end_date),
      total_records: @inventories.count
    }
  end
end
