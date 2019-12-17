# frozen_string_literal: true

class Api::V2::ReportsController < ApplicationController
  TOTAL_AMOUNT_FINANCIAL_EVENTS = FinancialEvent::TOTAL_AMOUNT_FINANCIAL_EVENTS.map { |s| "'#{s}'" }.join(', ').freeze
  OTHERS_FINANCIAL_EVENTS = FinancialEvent::OTHERS_FINANCIAL_EVENTS.map { |s| "'#{s}'" }.join(', ').freeze
  FINANCIALS_STATS_SQL = <<-SQL.squish
    COUNT(financials_data.total_orders) AS total_orders_count,
    SUM(financials_data.total_quantity) AS total_quantity_sum, SUM(financials_data.total_income) AS total_income_sum,
    SUM(financials_data.total_amazon_fee) AS total_amazon_fee_sum, SUM(financials_data.total_taxes) AS total_taxes_sum,
    SUM(financials_data.total_promotions) AS total_promotions_sum, SUM(financials_data.total_other_finances) AS total_other_finances_sum,
    SUM(financials_data.total_amazon_fee + financials_data.total_taxes + financials_data.total_promotions + financials_data.total_other_finances) AS total_fee_sum
  SQL
  FINANCIALS_WITH_SKU_STATS_SQL = <<-SQL.squish
    SUM(financials_data.total_quantity * (seller_skus.pack_count * seller_skus.cost)) AS total_sale_cost_price
  SQL
  FINANCIALS_EVENTS_STATS_SQL = <<-SQL.squish
    financial_events.seller_sku_id AS seller_sku_id,
    SUM(IF(financial_events.amount_type = 'Principal', financial_events.quantity, 0)) AS principal_quantity_sum,
    SUM(IF(financial_events.amount_type = 'Principal', financial_events.amount, 0)) AS principal_amount_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.amount_type IN (#{TOTAL_AMOUNT_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_fee_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.amount_type IN (#{OTHERS_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_financials_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.amount_type = 'PromotionMetaDataDefinitionValue', financial_events.amount, 0)) AS amazon_promotions_sum
  SQL
  INVENTORY_HISTORY_STATS_SQL = <<-SQL.squish
    inventory_histories.seller_sku_id AS seller_sku_id,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 1.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_1_day,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 7.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_7_days,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 30.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_30_days,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 60.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_60_days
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
        graph_data: graph_data,
        skus_without_cost: current_user.seller_skus.valid.where(cost: 0.0).count
      }
    }
  rescue => e
    render json: { status: 404, error: "Unexpected Error, Please try again! #{e}" }
  end

  def products
    start_date = Date.strptime(params[:startDate], '%d/%m/%Y') rescue Date.today - 1.month
    end_date = Date.strptime(params[:endDate], '%d/%m/%Y') rescue Date.today

    @inventories = current_user.seller_skus.valid.includes(
      :inventory_histories, user: :role, vendorasin: :asin_sellers,
                            recent_vendor: [:warehouse_vendor, user: :role], vendoritems: :vendor
    ).joins(:financial_events).where(FiltersService.purchase_date_query_string_for_events(start_date, end_date)).uniq
    inventories_count = @inventories.count
    @inventories = @inventories.page(params[:page] || 1).per(params[:per] || 10).load

    financials_events_stats = current_user.financial_events.with_orders.where(seller_sku_id: @inventories.pluck(:id))
                                            .where(FiltersService.purchase_date_query_string_for_events(start_date, end_date))
                                            .group('financial_events.seller_sku_id')
                                            .select(FINANCIALS_EVENTS_STATS_SQL).to_a
    inventory_history_stats = InventoryHistory.where(seller_sku_id: @inventories.pluck(:id))
                                              .group('inventory_histories.seller_sku_id')
                                              .with_stock.select(INVENTORY_HISTORY_STATS_SQL).to_a
    render json: {
      products: @inventories.as_json(start_date: start_date, end_date: end_date,
                                     financials_events_stats: financials_events_stats,
                                     inventory_history_stats: inventory_history_stats),
      total_records: inventories_count
    }
  end
end
