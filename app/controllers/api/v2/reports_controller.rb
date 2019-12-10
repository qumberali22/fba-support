# frozen_string_literal: true

class Api::V2::ReportsController < ApplicationController
  FINANCIALS_STATS_SQL = <<-SQL.squish
    COUNT(financials_data.total_orders) AS total_orders_count,
    SUM(financials_data.total_quantity) AS total_quantity_sum, SUM(financials_data.total_income) AS total_income_sum,
    SUM(financials_data.total_amazon_fee) AS total_amazon_fee_sum, SUM(financials_data.total_taxes) AS total_taxes_sum,
    SUM(financials_data.total_promotions) AS total_promotions_sum, SUM(financials_data.total_other_finances) AS total_other_finances_sum,
    SUM(financials_data.total_amazon_fee + financials_data.total_taxes + financials_data.total_promotions + financials_data.total_other_finances) AS total_fee_sum
  SQL
  FINANCIALS_WITH_SKU_STATS_SQL = <<-SQL.squish
    SUM(financials_data.total_quantity * seller_skus.cost) AS total_sale_cost_price
  SQL
  def sales
    start_date = Date.strptime(params[:startDate], '%d/%m/%Y')
    end_date = Date.strptime(params[:endDate], '%d/%m/%Y')
    financial_data = current_user.financials_data.where(FiltersService.purchase_date_query_string_for_financials(start_date, end_date))

    financials_stats = financial_data.select(FINANCIALS_STATS_SQL).first
    financials_with_sku_stats = financial_data.left_outer_joins(:seller_sku).select(FINANCIALS_WITH_SKU_STATS_SQL).first

    graph_data = GraphDataService.generate(financial_data, start_date, end_date)
    total_net_profit = ((financials_stats.total_income_sum.to_f - financials_stats.total_fee_sum.to_f.abs) - financials_with_sku_stats.total_sale_cost_price.to_f).round(2)
    render json: {
      status: 200,
      range: {
        start_date: start_date,
        end_date: end_date
      },
      data: {
        aggregate_data: {
          total_orders: financials_stats.total_orders_count.to_i,
          total_units_sold: financials_stats.total_quantity_sum.to_i,
          total_sale_amount: financials_stats.total_income_sum.to_f,
          total_sale_cost_price: financials_with_sku_stats.total_sale_cost_price.to_f,
          total_amazon_fee: financials_stats.total_amazon_fee_sum.to_f,
          total_taxes: financials_stats.total_taxes_sum.to_f,
          total_promotions: financials_stats.total_promotions_sum.to_f,
          total_other_finances: financials_stats.total_other_finances_sum.to_f,
          total_gross_profit: (financials_stats.total_income_sum.to_f - financials_with_sku_stats.total_sale_cost_price.to_f).round(2),
          total_net_profit: total_net_profit
        },
        graph_data: graph_data
      }
    }
  rescue => e
    render json: { status: 404, error: "Unexpected Error, Please try again! #{e}" }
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
