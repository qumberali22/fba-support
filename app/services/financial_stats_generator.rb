# frozen_string_literal: true

class FinancialStatsGenerator < ApplicationService
  attr_accessor :user, :start_date, :end_date, :exclude_cost

  TOTAL_AMOUNT_FINANCIAL_EVENTS = FinancialEvent::TOTAL_AMOUNT_FINANCIAL_EVENTS.map { |s| "'#{s}'" }.join(', ').freeze
  OTHERS_FINANCIAL_EVENTS = FinancialEvent::OTHERS_FINANCIAL_EVENTS.map { |s| "'#{s}'" }.join(', ').freeze
  FINANCIALS_STATS_SQL = <<-SQL.squish
    SUM(financials_data.total_orders) AS total_orders_count,
    SUM(financials_data.total_quantity) AS total_quantity_sum, SUM(financials_data.total_income) AS total_income_sum,
    SUM(financials_data.total_amazon_fee) AS total_amazon_fee_sum, SUM(financials_data.total_taxes) AS total_taxes_sum,
    SUM(financials_data.total_promotions) AS total_promotions_sum, SUM(financials_data.total_other_finances) AS total_other_finances_sum,
    SUM(financials_data.total_amazon_fee + financials_data.total_taxes + financials_data.total_promotions + financials_data.total_other_finances) AS total_fee_sum,
    SUM(financials_data.refund_units) AS total_refund_units_sum, SUM(financials_data.refund_sale) AS total_refund_sale_sum,
    SUM(financials_data.refund_total_amazon_fee) AS total_refund_amazon_fee_sum, SUM(financials_data.refund_total_taxes) AS total_refund_taxes_sum,
    SUM(financials_data.refund_total_promotions) AS total_refund_promotions_sum, SUM(financials_data.refund_total_other_finances) AS total_refund_other_finances_sum
  SQL

  FINANCIALS_WITH_SKU_STATS_SQL = <<-SQL.squish
    SUM(financials_data.total_quantity * (seller_skus.pack_count * seller_skus.cost)) AS total_sale_cost_price,
    SUM(financials_data.refund_units * (seller_skus.pack_count * seller_skus.cost)) AS total_refund_sale_cost_price
  SQL

  FINANCIALS_STATS_FOR_INVOICES_SQL = <<-SQL.squish
    SUM(financials_data.total_orders) AS total_orders_count,
    SUM(financials_data.total_quantity) AS total_quantity_sum, SUM(financials_data.total_income) AS total_income_sum,
    SUM(financials_data.total_amazon_fee) AS total_amazon_fee_sum, SUM(financials_data.total_taxes) AS total_taxes_sum,
    SUM(financials_data.total_promotions) AS total_promotions_sum, SUM(financials_data.total_other_finances) AS total_other_finances_sum,
    SUM(financials_data.total_amazon_fee + financials_data.total_taxes + financials_data.total_promotions + financials_data.total_other_finances) AS total_fee_sum,
    SUM(financials_data.refund_total_amazon_fee + financials_data.refund_total_taxes + financials_data.refund_total_promotions + financials_data.refund_total_other_finances) AS total_refund_fee_sum,
    SUM(financials_data.total_quantity * (seller_skus.pack_count * seller_skus.cost)) AS total_sale_cost_price,
    SUM(financials_data.refund_units * (seller_skus.pack_count * seller_skus.cost)) AS total_sale_cost_price_refund,
    SUM(financials_data.refund_units) AS total_refund_units_sum, SUM(financials_data.refund_sale) AS total_refund_sale_sum,
    SUM(financials_data.refund_units * (seller_skus.pack_count * seller_skus.cost)) AS total_refund_sale_cost_price,
    SUM(financials_data.refund_total_amazon_fee) AS total_refund_amazon_fee_sum, SUM(financials_data.refund_total_taxes) AS total_refund_taxes_sum,
    SUM(financials_data.refund_total_promotions) AS total_refund_promotions_sum, SUM(financials_data.refund_total_other_finances) AS total_refund_other_finances_sum
  SQL

  FINANCIALS_EVENTS_WITHOUT_SKUS_STATS_SQL = <<-SQL.squish
  amazon_order_id AS amazon_order_id,
  SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.seller_sku_id IS NULL AND financial_events.amount_type IN (#{TOTAL_AMOUNT_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_fee_sum,
  SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.seller_sku_id IS NULL AND financial_events.amount_type NOT IN (#{OTHERS_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_financials_sum,
  SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.seller_sku_id IS NULL AND financial_events.amount_type = 'PromotionMetaDataDefinitionValue', financial_events.amount, 0)) AS amazon_promotions_sum
  SQL

  FINANCIALS_EVENTS_STATS_SQL = <<-SQL.squish
    amazon_order_id AS amazon_order_id,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type <> 'RefundEventList', financial_events.quantity, 0)) AS principal_quantity_sum,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type <> 'RefundEventList', financial_events.amount, 0)) AS principal_amount_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type <> 'RefundEventList' AND financial_events.amount_type IN (#{TOTAL_AMOUNT_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_fee_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type <> 'RefundEventList' AND financial_events.amount_type NOT IN (#{OTHERS_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_financials_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type <> 'RefundEventList' AND financial_events.amount_type = 'PromotionMetaDataDefinitionValue', financial_events.amount, 0)) AS amazon_promotions_sum
  SQL

  REFUND_FINANCIALS_EVENTS_STATS_SQL = <<-SQL.squish
    amazon_order_id AS amazon_order_id,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type = 'RefundEventList', financial_events.quantity, 0)) AS refund_principal_quantity_sum,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type = 'RefundEventList', financial_events.amount, 0)) AS refund_principal_amount_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type = 'RefundEventList' AND financial_events.amount_type IN (#{TOTAL_AMOUNT_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS refund_amazon_fee_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type = 'RefundEventList' AND financial_events.amount_type NOT IN (#{OTHERS_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS refund_amazon_financials_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type = 'RefundEventList' AND financial_events.amount_type = 'PromotionMetaDataDefinitionValue', financial_events.amount, 0)) AS refund_amazon_promotions_sum
  SQL

  AMOUNT_TOTAL_SQL = <<-SQL.squish
  amazon_order_id AS amazon_order_id,
  transaction_type AS transaction_type,
  SUM(IF(financial_events.amazon_order_id IS NULL AND financial_events.seller_sku_id IS NULL, financial_events.amount, 0)) AS total_amount
  SQL

  MWS_ORDER_ITEM_COST_SQL = <<-SQL.squish
  seller_skus.sku AS sku,
  SUM(mws_order_items.retailer_purchase_cost * seller_skus.pack_count) AS cost
  SQL

  def initialize(user:, start_date:, end_date:, exclude_without_cost: false, for_invoices: false, seller_sku_ids: [], for_report: true)
    @user       = user
    @start_date = start_date
    @end_date   = end_date
    @exclude_without_cost = exclude_without_cost
    @for_invoices = for_invoices
    @seller_sku_ids = seller_sku_ids
    @for_report = for_report
    @query_for_financial__data = FiltersService.purchase_date_query_string_for_financials(start_date, end_date)
    @query_for_financial__events = FiltersService.purchase_date_query_string_for_events(start_date, end_date)
  end

  def call
    return unless user

    stats
  end

  private

  def stats
    financial_data = user.financials_data.where(@query_for_financial__data)
    if @seller_sku_ids.present?
      financials_with_skus = financial_data.left_outer_joins(:seller_sku).where(seller_skus: {id: @seller_sku_ids, skip_from_calculation: @exclude_without_cost})
    else
      financials_with_skus = financial_data.left_outer_joins(:seller_sku).where(seller_skus: {skip_from_calculation: @exclude_without_cost})
    end
    old_date = financials_with_skus.order("purchase_date DESC").last&.purchase_date || Time.now
    prep_fee, beta_prep_fee = 0, 0

    financials_with_skus.group(:sku).select("financials_data.id, financials_data.sku, SUM(total_quantity) as amz_quantity").each do |f_data|
      seller_sku = SellerSku.find_by(sku: f_data[:sku])
      work_orders_quantity = OutboundShipment.where.not(shipment_id: nil).joins(vendoritem: :seller_sku).where("seller_skus.sku = ? AND outbound_shipments.created_at > ?", f_data[:sku], old_date - 1.month).sum(:case_qty)
      prep_fee += seller_sku&.prep_fee.to_f * (f_data[:amz_quantity] >= work_orders_quantity ? work_orders_quantity : f_data[:amz_quantity])

      beta_work_orders_quantity = OutboundShipment.where.not(shipment_id: nil).joins(vendoritem: :seller_sku).where("seller_skus.sku = ?", f_data[:sku]).sum(:case_qty)
      beta_prep_fee += seller_sku&.prep_fee.to_f * (f_data[:amz_quantity] >= beta_work_orders_quantity ? beta_work_orders_quantity : f_data[:amz_quantity])
    end
    if @for_invoices
      missing_cost_skus = financials_with_skus.where.not("cost > 0").pluck(:sku).uniq
      aggregate_data_hash_for_invoices(financials_with_skus.select(FINANCIALS_STATS_FOR_INVOICES_SQL).first, financials_with_skus.fulfilled_by_merchant, financials_with_skus.fulfilled_by_amazon, prep_fee, beta_prep_fee, missing_cost_skus)
    else
      aggregate_data_hash(
        financials_stats: financial_data.select(FINANCIALS_STATS_SQL).first,
        financials_with_sku_stats: financials_with_skus.select(FINANCIALS_WITH_SKU_STATS_SQL).first
      )
    end
  end

  def aggregate_data_hash_for_invoices(financials_with_sku_stats, financials_with_skus_fulfilled_by_merchant, financials_with_skus_fulfilled_by_amazon, prep_fee, beta_prep_fee, missing_cost_skus)
    financials_with_sku_stats_fulfilled_by_merchant = financials_with_skus_fulfilled_by_merchant.select(FINANCIALS_STATS_FOR_INVOICES_SQL).first
    financials_with_sku_stats_fulfilled_by_amazon = financials_with_skus_fulfilled_by_amazon.select(FINANCIALS_STATS_FOR_INVOICES_SQL).first
    total_net_profit = financials_with_sku_stats&.total_income_sum.to_f - financials_with_sku_stats&.total_fee_sum.to_f.abs
    total_net_profit = (total_net_profit - financials_with_sku_stats&.total_sale_cost_price.to_f).round(2)
    sale_price_profit = total_net_profit - prep_fee
    margin = sale_price_profit / financials_with_sku_stats&.total_income_sum.to_f * 100
    combine_data = {}
    total_sale_cost_price_fulfilled_by_merchant, total_sale_cost_price_refund_by_merchant = calculate_product_cost_for_merchant(financials_with_skus_fulfilled_by_merchant.map(&:sku))

    combine_data.merge!({
      total_units_sold: financials_with_sku_stats&.total_quantity_sum.to_i,
      total_units_sold_fulfilled_by_merchant: financials_with_sku_stats_fulfilled_by_merchant&.total_quantity_sum.to_i,
      total_units_sold_fulfilled_by_amazon: financials_with_sku_stats_fulfilled_by_amazon&.total_quantity_sum.to_i,

      total_sale_amount: financials_with_sku_stats&.total_income_sum.to_f,
      total_sale_amount_fulfilled_by_merchant: financials_with_sku_stats_fulfilled_by_merchant&.total_income_sum.to_f,
      total_sale_amount_fulfilled_by_amazon: financials_with_sku_stats_fulfilled_by_amazon&.total_income_sum.to_f,

      total_sale_cost_price: financials_with_sku_stats&.total_sale_cost_price.to_f,
      total_sale_cost_price_fulfilled_by_merchant: total_sale_cost_price_fulfilled_by_merchant.to_f,
      total_sale_cost_price_fulfilled_by_amazon: financials_with_sku_stats_fulfilled_by_amazon&.total_sale_cost_price.to_f,

      total_amazon_fee: financials_with_sku_stats&.total_amazon_fee_sum.to_f,
      total_amazon_fee_fulfilled_by_merchant: financials_with_sku_stats_fulfilled_by_merchant&.total_amazon_fee_sum.to_f,
      total_amazon_fee_fulfilled_by_amazon: financials_with_sku_stats_fulfilled_by_amazon&.total_amazon_fee_sum.to_f,

      total_promotions: financials_with_sku_stats&.total_promotions_sum.to_f,
      total_promotions_fulfilled_by_merchant: financials_with_sku_stats_fulfilled_by_merchant&.total_promotions_sum.to_f + financials_with_sku_stats_fulfilled_by_merchant&.total_refund_promotions_sum.to_f,
      total_promotions_fulfilled_by_amazon: financials_with_sku_stats_fulfilled_by_amazon&.total_promotions_sum.to_f + financials_with_sku_stats_fulfilled_by_amazon&.total_refund_promotions_sum.to_f,

      total_other_finances: financials_with_sku_stats&.total_other_finances_sum.to_f,
      total_other_finances_fulfilled_by_merchant: financials_with_sku_stats_fulfilled_by_merchant&.total_other_finances_sum.to_f + financials_with_sku_stats_fulfilled_by_merchant&.total_refund_other_finances_sum.to_f,
      total_other_finances_fulfilled_by_amazon: financials_with_sku_stats_fulfilled_by_amazon&.total_other_finances_sum.to_f + financials_with_sku_stats_fulfilled_by_amazon&.total_refund_other_finances_sum.to_f,

      prep_fee: prep_fee,
      beta_prep_fee: beta_prep_fee,

      total_gross_profit: (financials_with_sku_stats&.total_income_sum.to_f - financials_with_sku_stats&.total_sale_cost_price.to_f).round(2),
      total_gross_profit_fulfilled_by_merchant: (financials_with_sku_stats_fulfilled_by_merchant&.total_income_sum.to_f - financials_with_sku_stats_fulfilled_by_merchant&.total_sale_cost_price.to_f).round(2),
      total_gross_profit_fulfilled_by_amazon: (financials_with_sku_stats_fulfilled_by_amazon&.total_income_sum.to_f - financials_with_sku_stats_fulfilled_by_amazon&.total_sale_cost_price.to_f).round(2),

      total_net_profit: total_net_profit,
      total_net_profit_fulfilled_by_merchant: (financials_with_sku_stats_fulfilled_by_merchant&.total_income_sum.to_f - financials_with_sku_stats_fulfilled_by_merchant&.total_fee_sum.to_f.abs - financials_with_sku_stats_fulfilled_by_merchant&.total_sale_cost_price.to_f).round(2),
      total_net_profit_fulfilled_by_amazon: (financials_with_sku_stats_fulfilled_by_amazon&.total_income_sum.to_f - financials_with_sku_stats_fulfilled_by_amazon&.total_fee_sum.to_f.abs - financials_with_sku_stats_fulfilled_by_amazon&.total_sale_cost_price.to_f).round(2),

      sale_price_profit: sale_price_profit,
      missing_cost_skus: missing_cost_skus.count,
      margin: margin.nan? ? 0 : margin
    })

    if @for_report
      charges = calculate_extra_charges
      combine_data.merge!({
        total_units_refund_by_merchant: financials_with_sku_stats_fulfilled_by_merchant&.total_refund_units_sum.to_i,
        total_units_refund_by_amazon: financials_with_sku_stats_fulfilled_by_amazon&.total_refund_units_sum.to_i,

        total_sale_amount_refund_by_merchant: financials_with_sku_stats_fulfilled_by_merchant&.total_refund_sale_sum.to_f,
        total_sale_amount_refund_by_amazon: financials_with_sku_stats_fulfilled_by_amazon&.total_refund_sale_sum.to_f,

        total_sale_cost_price_refund_by_merchant: total_sale_cost_price_refund_by_merchant.to_f,
        total_sale_cost_price_refund_by_amazon: financials_with_sku_stats_fulfilled_by_amazon&.total_sale_cost_price_refund.to_f,

        beta_prep_fee_for_invoices: calculate_beta_prep_fee,

        extra_charges_by_merchant: charges[:extra_charges_by_merchant],
        extra_charges_by_amazon: charges[:extra_charges_by_amazon]
      })
    end
    combine_data
  end

  def calculate_product_cost_for_merchant(skus)
    affiliate_skus = SellerSku.where(sku: skus).where(skip_from_calculation: false).joins(:financial_events).where("financial_events.amazon_order_id IS NOT NULL").where(@query_for_financial__events).uniq
    costs = []
    affiliate_skus.each do |seller_sku|
      total_pack_cost = 0
      financial_events = seller_sku.financial_events.with_orders.where(@query_for_financial__events).order("posted_date DESC")
      financial_events.where(transaction_type: "ShipmentEventList").group(:amazon_order_id).select(FINANCIALS_EVENTS_STATS_SQL).each do |e|
        costs << {
          sales_cost_by_merchant: calculate_cost(seller_sku, e[:amazon_order_id], e[:principal_quantity_sum].to_i)
        }
      end
      financial_events.where(transaction_type: "RefundEventList").group(:amazon_order_id).select(REFUND_FINANCIALS_EVENTS_STATS_SQL).each do |e|
        costs << {
          refund_sales_cost_by_merchant: calculate_cost(seller_sku, e[:amazon_order_id], e[:refund_principal_quantity_sum].to_i)
        }
      end
    end
    total_sale_cost_price_fulfilled_by_merchant = costs.sum{|record| record[:sales_cost_by_merchant].to_f}
    total_sale_cost_price_refund_by_merchant = costs.sum{|record| record[:refund_sales_cost_by_merchant].to_f}

    [total_sale_cost_price_fulfilled_by_merchant, total_sale_cost_price_refund_by_merchant]
  end

  def calculate_cost(seller_sku, amazon_order_id, principal_quantity_sum)
    total_pack_cost = 0
    if seller_sku.fulfillment_channel != "AMAZON_NA"
      retailer_purchase_cost = MwsOrderItem.joins(:mws_order).where(sku: seller_sku.sku).where(mws_orders: {amazon_order_id: amazon_order_id, user_id: @user.id})&.last&.retailer_purchase_cost.to_f
      total_pack_cost = (seller_sku.pack_count * retailer_purchase_cost) * principal_quantity_sum
    else
      total_pack_cost = (seller_sku.pack_cost * principal_quantity_sum)
    end
  end

  def calculate_beta_prep_fee
    affiliate_skus = @user.seller_skus.where(skip_from_calculation: false).joins(:financial_events).where("financial_events.amazon_order_id IS NOT NULL").where(@query_for_financial__events).uniq
    skus = []
    affiliate_skus.each do |seller_sku|
      channel = fulfillment_channel(seller_sku.fulfillment_channel)
      sku_data = {sku: seller_sku.sku, fulfillment_channel: channel, fees: []}
      financial_events = seller_sku.financial_events.with_orders.where(@query_for_financial__events).order("posted_date DESC")
      work_orders_quantity = OutboundShipment.where.not(shipment_id: nil).joins(vendoritem: :seller_sku).where("seller_skus.sku = ? AND outbound_shipments.created_at > ?", seller_sku.sku, financial_events.last.posted_date - 1.month).sum(:case_qty)
      beta_work_orders_quantity = OutboundShipment.where.not(shipment_id: nil).joins(vendoritem: :seller_sku).where("seller_skus.sku = ?", seller_sku.sku).sum(:case_qty)
      # next unless work_orders_quantity > 0
      financial_events.where(transaction_type: "ShipmentEventList").group(:amazon_order_id).select(FINANCIALS_EVENTS_STATS_SQL).each do |e|
        sku_data[:fees] << calculate_fee(e[:principal_quantity_sum].to_i, seller_sku, work_orders_quantity, beta_work_orders_quantity, "Order")
      end

      financial_events.where(transaction_type: "RefundEventList").group(:amazon_order_id).select(REFUND_FINANCIALS_EVENTS_STATS_SQL).each do |e|
        sku_data[:fees] << calculate_fee(e[:refund_principal_quantity_sum].to_i, seller_sku, work_orders_quantity, beta_work_orders_quantity, "Refund")
      end
      skus << sku_data
    end
    beta_prep_fee = skus.map{|a| a[:fees].sum{|b| b[:beta_prep_fee].to_f}}.sum
    beta_prep_fee
  end

  def calculate_fee(principal_quantity_sum, seller_sku, work_orders_quantity, beta_work_orders_quantity, order_type)
    prep_fee, work_orders_quantity = order_prep_fee(principal_quantity_sum, work_orders_quantity, seller_sku.prep_fee, order_type)
    beta_prep_fee, beta_work_orders_quantity = order_prep_fee(principal_quantity_sum, beta_work_orders_quantity, seller_sku.prep_fee, order_type)
    prep_fee, beta_prep_fee = [0, 0] if seller_sku.fulfillment_channel != "AMAZON_NA"
    {
      beta_prep_fee: beta_prep_fee
    }
  end

  def calculate_extra_charges
    charges = []
    financial_events_without_skus = FinancialEvent.where.not(amazon_order_id: nil).where(seller_sku_id: nil, user_id: @user.id).where(@query_for_financial__events)
    financial_events_without_skus.group(:amazon_order_id).select(FINANCIALS_EVENTS_WITHOUT_SKUS_STATS_SQL).each do |e|
      channel = MwsOrder.where(amazon_order_id: e[:amazon_order_id], user_id: @user.id)&.last&.fulfillment_channel
      amazon_finalcials_total = e[:amazon_fee_sum].to_f + e[:amazon_financials_sum].to_f + e[:amazon_promotions_sum].to_f
      charges << {fulfillment_channel: fulfillment_channel(channel), extra_charges: amazon_finalcials_total}
    end

    financial_events_without_order_with_sku = @user.financial_events.where(amazon_order_id: nil).where.not(seller_sku_id: nil).where(@query_for_financial__events)
    financial_events_without_order_with_sku.each do |event|
      charges << {fulfillment_channel: fulfillment_channel(event.seller_sku&.fulfillment_channel), extra_charges: event.amount}
    end
    @user.financial_events.where(amazon_order_id: nil, seller_sku_id: nil).where(@query_for_financial__events).group(:transaction_type).select(AMOUNT_TOTAL_SQL).each do |e|
      charges << {fulfillment_channel: "FBA", extra_charges: e[:total_amount]}
    end

    {
      extra_charges_by_amazon: charges.select{|charge| charge[:fulfillment_channel] == "FBA"}.sum{|c| c[:extra_charges]}.round(2),
      extra_charges_by_merchant: charges.select{|charge| charge[:fulfillment_channel] == "FBM"}.sum{|c| c[:extra_charges]}.round(2)
    }
  end

  def fulfillment_channel(channel)
    return "FBA" if channel == "AMAZON_NA" || channel == "Amazon"

    return "FBM" if channel != "AMAZON_NA" || channel == "Merchant"
  end

  def aggregate_data_hash(financials_stats:, financials_with_sku_stats:)
    total_net_profit = (financials_stats.total_income_sum.to_f + financials_stats.total_refund_sale_sum.to_f)  + (financials_stats.total_fee_sum.to_f + financials_stats.total_refund_amazon_fee_sum.to_f) - financials_with_sku_stats.total_sale_cost_price.to_f + financials_with_sku_stats.total_refund_sale_cost_price.to_f
    total_gross_profit = (financials_stats.total_income_sum.to_f + financials_stats.total_refund_sale_sum.to_f) - financials_with_sku_stats.total_sale_cost_price.to_f + financials_with_sku_stats.total_refund_sale_cost_price.to_f

    {
      total_orders: financials_stats&.total_orders_count.to_i,
      total_units_sold: financials_stats&.total_quantity_sum.to_i,
      total_sale_amount: financials_stats&.total_income_sum.to_f,
      total_sale_cost_price: financials_with_sku_stats&.total_sale_cost_price.to_f,
      total_refund_sale_cost_price: financials_with_sku_stats&.total_refund_sale_cost_price.to_f,
      total_amazon_fee: financials_stats&.total_amazon_fee_sum.to_f,
      total_taxes: financials_stats&.total_taxes_sum.to_f,
      total_promotions: financials_stats&.total_promotions_sum.to_f,
      total_other_finances: financials_stats&.total_other_finances_sum.to_f,
      total_gross_profit: total_gross_profit.round(2),
      total_net_profit: total_net_profit,
      refund_units: financials_stats&.total_refund_units_sum,
      refund_sale: financials_stats&.total_refund_sale_sum,
      total_refund_other_finances: financials_stats&.total_refund_other_finances_sum.to_f,
      total_refund_amazon_fee: financials_stats&.total_refund_amazon_fee_sum.to_f,
      total_refund_promotions: financials_stats&.total_refund_promotions_sum.to_f
    }
  end

  def order_prep_fee(amz_order_quantity, work_orders_quantity, sku_prep_fee, order_type)
    order_prep_fee = 0
    if work_orders_quantity >= amz_order_quantity
      order_prep_fee = amz_order_quantity * sku_prep_fee
    elsif work_orders_quantity > 0 && amz_order_quantity > 0
      order_prep_fee = work_orders_quantity * sku_prep_fee
    end
    work_orders_quantity -= amz_order_quantity
    order_prep_fee = order_prep_fee * -1 if order_type == "Refund"
    [order_prep_fee, work_orders_quantity]
  end

end
