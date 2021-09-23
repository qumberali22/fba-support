# frozen_string_literal: true

class Api::V2::ReportsController < ApplicationController
  before_action :authenticate_user!


  TOTAL_AMOUNT_FINANCIAL_EVENTS = FinancialEvent::TOTAL_AMOUNT_FINANCIAL_EVENTS.map { |s| "'#{s}'" }.join(', ').freeze
  OTHERS_FINANCIAL_EVENTS = FinancialEvent::OTHERS_FINANCIAL_EVENTS.map { |s| "'#{s}'" }.join(', ').freeze
  FINANCIALS_EVENTS_STATS_SQL = <<-SQL.squish
    financial_events.seller_sku_id AS seller_sku_id,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type <> 'RefundEventList', financial_events.quantity, 0)) AS principal_quantity_sum,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type <> 'RefundEventList', financial_events.amount, 0)) AS principal_amount_sum,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type = 'RefundEventList', financial_events.quantity, 0)) AS total_refund_units_sum,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type = 'RefundEventList', financial_events.amount, 0)) AS total_refund_sale_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type <> 'RefundEventList' AND financial_events.amount_type IN (#{TOTAL_AMOUNT_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_fee_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type <> 'RefundEventList' AND financial_events.amount_type NOT IN (#{OTHERS_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_financials_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type <> 'RefundEventList' AND financial_events.amount_type = 'PromotionMetaDataDefinitionValue', financial_events.amount, 0)) AS amazon_promotions_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type = 'RefundEventList' AND financial_events.amount_type IN (#{TOTAL_AMOUNT_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_fee_sum_refund,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type = 'RefundEventList' AND financial_events.amount_type NOT IN (#{OTHERS_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_financials_sum_refund,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type = 'RefundEventList' AND financial_events.amount_type = 'PromotionMetaDataDefinitionValue', financial_events.amount, 0)) AS amazon_promotions_sum_refund
  SQL
  INVENTORY_HISTORY_STATS_SQL = <<-SQL.squish
    inventory_histories.seller_sku_id AS seller_sku_id,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 1.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_1_day,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 7.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_7_days,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 30.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_30_days,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 60.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_60_days
  SQL

  before_action :authenticate_stats_api!, only: %i[sales_stats pending_pos_stats inbound_shipments_stats]

  def sales
    start_date = Date.strptime(params[:startDate], '%d/%m/%Y')
    end_date = Date.strptime(params[:endDate], '%d/%m/%Y')
    financial_data = current_user.financials_data.where(FiltersService.purchase_date_query_string_for_financials(start_date, end_date))

    graph_data, combined_data = GraphDataService.generate(financial_data, start_date, end_date, false, current_user)
    render json: {
      status: 200,
      range: {
        start_date: start_date,
        end_date: end_date
      },
      data: {
        graph_data: graph_data,
        combined_data: combined_data,
        skus_without_cost: current_user.seller_skus.valid.where(cost: [0.0, nil]).count
      }
    }
  rescue => e
    render json: { status: 404, error: "Unexpected Error, Please try again! #{e}" }
  end

  def sales_data
    start_date = Date.strptime(params[:start_date], '%d/%m/%Y')
    end_date = Date.strptime(params[:end_date], '%d/%m/%Y')
    financial_data = current_user.financials_data.where(FiltersService.purchase_date_query_string_for_financials(start_date, end_date))

    graph_data = GraphDataService.generate_repricer_graph(financial_data, start_date, end_date)
    render json: {
      success: true,
      graph_data: graph_data
    }, status: 200
  rescue => e
    render json: { success: false, error: "Unexpected Error, Please try again! #{e}" }, status: 422
  end


  def products
    start_date = Date.strptime(params[:startDate], '%d/%m/%Y') rescue Date.today - 1.month
    end_date = Date.strptime(params[:endDate], '%d/%m/%Y') rescue Date.today
    # @inventories = current_user.seller_skus.valid.allowed_for_profit.includes(
    #   :inventory_histories, user: :role, vendorasin: :asin_sellers,
    #                         recent_vendor: [:warehouse_vendor, user: :role], vendoritems: :vendor
    # ).joins(:financial_events).where(FiltersService.purchase_date_query_string_for_events(start_date, end_date)).distinct
    @inventories = current_user.seller_skus.valid.allowed_for_profit.includes(
      :inventory_histories, user: :role, vendorasin: :asin_sellers,
                            recent_vendor: [:warehouse_vendor, user: :role], vendoritems: :vendor
    ).joins(:financial_events).where('profit > 0').distinct.limit(50)

    inventories_count = @inventories.count
    params[:sortOptions] = JSON.parse(params[:sortOptions])
    unless params[:sortOptions].blank?
      @inventories = (@inventories.sort_by { |inventory| inventory.method(params[:sortOptions][:column_to_sort]).call(start_date, end_date).to_i }) if params[:sortOptions][:column_to_sort]
      @inventories.reverse! if params[:sortOptions][:order] == 'desc'
    end
      @inventories = Kaminari.paginate_array(@inventories).page(params[:page] || 1).per(params[:per] || 10) unless params[:without_pagination]

    financials_events_stats = FinancialEvent.with_orders.where(seller_sku_id: @inventories.pluck(:id))
                                            .where(FiltersService.purchase_date_query_string_for_events(start_date, end_date))
                                            .group('financial_events.seller_sku_id')
                                            .select(FINANCIALS_EVENTS_STATS_SQL).to_a
    inventory_history_stats = InventoryHistory.where(seller_sku_id: @inventories.pluck(:id))
                                              .group('inventory_histories.seller_sku_id')
                                              .with_stock.select(INVENTORY_HISTORY_STATS_SQL).to_a
    render json: {
      products: @inventories.as_json(
        start_date: start_date, end_date: end_date,
        not_required_for_sales_report: true,
        financials_events_stats: financials_events_stats,
        inventory_history_stats: inventory_history_stats),
      total_records: inventories_count
    }
  end

  def sales_stats
    start_date = params[:start_date].to_date rescue Date.today - 1.month
    end_date   = params[:end_date].to_date rescue Date.today

    render json: {
      status: 200,
      data: FinancialStatsGenerator.call(user: @user, start_date: start_date, end_date: end_date)
    }
  end

  def pending_pos_stats
    render json: {
      status: 200,
      data: {
        total_pending_pos: @user.pending_pos.count,
        received_pending_pos: @user.pending_pos.joins(:outbound_shipments).count
      }
    }
  end

  def inbound_shipments_stats
    render json: {
      status: 200,
      data: InboundShipmentStatsGenerator.call(user: @user)
    }
  end

  private

  def authenticate_stats_api!
    @user = User.find_by(id: params[:user_id])

    if @user.blank?
      render json: { status: 404, error: 'User not found' }
    elsif current_user.blank? || !(current_user.admin? || current_user.id == @user.affiliate_manager_id)
      render json: { status: 401, error: 'You are not authorized to perform this action' }
    end
  end
end
