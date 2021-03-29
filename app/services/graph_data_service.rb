# frozen_string_literal: true

class GraphDataService
  FINANCIALS_WITH_SKU_STATS_SQL = <<-SQL.squish
    SUM(financials_data.total_orders) AS total_orders_count,
    MAX(financials_data.purchase_date) AS purchase_date, SUM(financials_data.total_income) AS total_income_sum,
    SUM(financials_data.total_amazon_fee) AS total_amazon_fee_sum, SUM(financials_data.total_taxes) AS total_taxes_sum,
    SUM(financials_data.total_promotions) AS total_promotions_sum, SUM(financials_data.total_other_finances) AS total_other_finances_sum,
    SUM(financials_data.total_quantity) AS total_quantity_sum,
    SUM(financials_data.total_amazon_fee + financials_data.total_taxes + financials_data.total_promotions + financials_data.total_other_finances) AS total_fee_sum,
    SUM(financials_data.total_quantity * seller_skus.pack_count * seller_skus.cost) AS total_sale_cost_price,
    SUM(financials_data.refund_units) AS refund_units,
    SUM(financials_data.refund_sale) AS refund_sale, SUM(financials_data.refund_units * (seller_skus.pack_count * seller_skus.cost)) AS total_refund_sale_cost_price,
    SUM(financials_data.refund_total_amazon_fee) AS total_refund_amazon_fee_sum, SUM(financials_data.refund_total_taxes) AS total_refund_taxes_sum,
    SUM(financials_data.refund_total_promotions) AS total_refund_promotions_sum, SUM(financials_data.refund_total_other_finances) AS total_refund_other_finances_sum
  SQL

  FINANCIALS_EVENTS_STATS_SQL = <<-SQL.squish
    amazon_order_id AS amazon_order_id,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type <> 'RefundEventList', financial_events.quantity, 0)) AS principal_quantity_sum
  SQL

  COST_FULFILLED_BY_AMAZON = <<-SQL.squish
    SUM(financials_data.total_quantity * seller_skus.pack_count * seller_skus.cost) AS total_sale_cost_price
  SQL

  def self.generate(financial_data, start_date = DateTime.now.beginning_of_month, end_date = DateTime.now.end_of_month, skip_from_calculation = false)
    data_hash = create_data_hash
    return if financial_data.count.zero?

    financials = financial_data.where(FiltersService.purchase_date_query_string_for_financials(start_date, end_date))
    financials_with_skus = financials.left_outer_joins(:seller_sku).where("seller_skus.skip_from_calculation = ?", skip_from_calculation)
    financials_with_sku_stats = financials_with_skus.group('TO_DAYS(financials_data.purchase_date)').select(FINANCIALS_WITH_SKU_STATS_SQL).to_a

    (start_date..end_date).each do |date|

      financial_with_sku_stats = financials_with_sku_stats.find { |stats| stats.purchase_date.to_date == date }

      if financial_with_sku_stats

        financials_with_sku_fulfilled_by_amazon = financials_with_skus.where(FiltersService.purchase_date_query_string_for_financials(date, date)).fulfilled_by_amazon.group('TO_DAYS(financials_data.purchase_date)').select(COST_FULFILLED_BY_AMAZON)
        total_sale_cost_price_fulfilled_by_merchant = calculate_product_cost_for_merchant(financials_with_skus.where(FiltersService.purchase_date_query_string_for_financials(date, date)).fulfilled_by_merchant.map(&:sku), date, date)

        total_sale_cost_price = financials_with_sku_fulfilled_by_amazon.first[:total_sale_cost_price].to_f + total_sale_cost_price_fulfilled_by_merchant
        total_net_profit = ((financial_with_sku_stats.total_income_sum - financial_with_sku_stats.total_fee_sum.abs) - total_sale_cost_price)
        total_gross_profit = (financial_with_sku_stats.total_income_sum - total_sale_cost_price)
        #total_net_profit = (financial_with_sku_stats.total_income_sum.to_f + financial_with_sku_stats.refund_sale.to_f)  + (financial_with_sku_stats.total_fee_sum.to_f + financial_with_sku_stats.total_refund_amazon_fee_sum.to_f) - financial_with_sku_stats.total_sale_cost_price.to_f + financial_with_sku_stats.total_refund_sale_cost_price.to_f
        #total_gross_profit = (financial_with_sku_stats.total_income_sum.to_f + financial_with_sku_stats.refund_sale.to_f) - financial_with_sku_stats.total_sale_cost_price.to_f + financial_with_sku_stats.total_refund_sale_cost_price.to_f

        add_data_attributes!(data_hash, date: date.strftime('%Q').to_i, total_orders: financial_with_sku_stats.total_orders_count,
                                        total_sale_amount: financial_with_sku_stats.total_income_sum,
                                        total_sale_cost_price: total_sale_cost_price,
                                        total_amazon_fee: financial_with_sku_stats.total_amazon_fee_sum.abs,
                                        total_taxes: financial_with_sku_stats.total_taxes_sum.abs,
                                        total_promotions: financial_with_sku_stats.total_promotions_sum.abs,
                                        total_other_finances: financial_with_sku_stats.total_other_finances_sum.abs,
                                        total_gross_profit: total_gross_profit,
                                        total_net_profit: total_net_profit,
                                        total_units_sold: financial_with_sku_stats.total_quantity_sum,
                                        refund_units: financial_with_sku_stats&.refund_units,
                                        refund_sale: financial_with_sku_stats&.refund_sale,
                                        total_refund_sale_cost_price: financial_with_sku_stats&.total_refund_sale_cost_price.to_f,
                                        total_refund_amazon_fee: financial_with_sku_stats&.total_refund_amazon_fee_sum.to_f,
                                        total_refund_promotions: financial_with_sku_stats&.total_refund_promotions_sum.to_f,
                                        total_refund_other_finances: financial_with_sku_stats&.total_refund_other_finances_sum.to_f)
      else
        add_data_attributes!(data_hash, date: date.strftime('%Q').to_i)
      end
    end
    data_hash
  end

  def self.calculate_product_cost_for_merchant(skus, start_date, end_date, skip_from_calculation = false)
    seller_skus = SellerSku.where(sku: skus)
    affiliate_skus = seller_skus&.where(skip_from_calculation: skip_from_calculation).includes(:inventory_histories, user: :role, vendorasin: :asin_sellers, recent_vendor: [:warehouse_vendor, user: :role], vendoritems: :vendor).joins(:financial_events).where("financial_events.amazon_order_id IS NOT NULL").where(@query_for_financial__events).uniq
    costs = []
    affiliate_skus.each do |seller_sku|
      financial_events = seller_sku.financial_events.with_orders.where(FiltersService.purchase_date_query_string_for_events(start_date, end_date)).order("posted_date DESC")
      financial_events.where(transaction_type: "ShipmentEventList").group(:amazon_order_id).select(FINANCIALS_EVENTS_STATS_SQL).each do |e|
        total_pack_cost = 0
        retailer_purchase_cost = MwsOrderItem.joins(:mws_order).where(sku: seller_sku.sku).where(mws_orders: {amazon_order_id: amazon_order_id, user_id: seller_sku.user.id})&.last&.retailer_purchase_cost.to_f
        total_pack_cost = (seller_sku.pack_count * retailer_purchase_cost) * principal_quantity_sum
        costs << {
          sales_cost_by_merchant: total_pack_cost
        }
      end
    end
    total_sale_cost_price_fulfilled_by_merchant = costs.sum{|record| record[:sales_cost_by_merchant].to_f}
    total_sale_cost_price_fulfilled_by_merchant
  end

  def self.generate_repricer_graph(financial_data, start_date = DateTime.now.beginning_of_month, end_date = DateTime.now.end_of_month, skip_from_calculation = false)
    @data_array = []
    return @data_array if financial_data.count.zero?

    financials = financial_data.where(FiltersService.purchase_date_query_string_for_financials(start_date, end_date))
    financials_with_sku_stats = financials.left_outer_joins(:seller_sku).where("seller_skus.skip_from_calculation = ?", skip_from_calculation).group('TO_DAYS(financials_data.purchase_date)').select(FINANCIALS_WITH_SKU_STATS_SQL).to_a

    (start_date..end_date).each do |date|
      financial_with_sku_stats = financials_with_sku_stats.find { |stats| stats.purchase_date.to_date == date }
      if financial_with_sku_stats
        total_net_profit = ((financial_with_sku_stats.total_income_sum - financial_with_sku_stats.total_fee_sum.abs) - financial_with_sku_stats.total_sale_cost_price)
        percentage_profit = (total_net_profit/financial_with_sku_stats.total_income_sum) * 100
        @data_array << {date: date, total_sale_amount: financial_with_sku_stats.total_income_sum, total_gross_profit: (financial_with_sku_stats.total_income_sum - financial_with_sku_stats.total_sale_cost_price), total_net_profit: total_net_profit, percentage_profit: (total_net_profit/financial_with_sku_stats.total_income_sum) * 100}
      end
    end
    @data_array
  end

  def self.create_data_hash
    {
      total_orders: [],
      total_sale_amount: [],
      total_sale_cost_price: [],
      total_amazon_fee: [],
      total_taxes: [],
      total_promotions: [],
      total_other_finances: [],
      total_gross_profit: [],
      total_net_profit: [],
      total_units_sold: [],
      refund_units: [],
      refund_sale: [],
      total_refund_sale_cost_price: [],
      total_refund_amazon_fee: [],
      total_refund_promotions: [],
      total_refund_other_finances: []
    }
  end

  def self.add_data_attributes!(data_hash, date:, total_orders: 0, total_sale_amount: 0.0,
                                total_sale_cost_price: 0.0, total_amazon_fee: 0.0, total_taxes: 0.0, total_promotions: 0.0,
                                total_other_finances: 0.0, total_gross_profit: 0.0, total_net_profit: 0.0, total_units_sold: 0.0,
                                refund_units: 0, refund_sale: 0.0, total_refund_sale_cost_price: 0.0, total_refund_amazon_fee: 0.0,
                                total_refund_promotions:0.0, total_refund_other_finances: 0.0)
    data_hash[:total_orders]                  << [date, total_orders]
    data_hash[:total_sale_amount]             << [date, total_sale_amount]
    data_hash[:total_sale_cost_price]         << [date, total_sale_cost_price]
    data_hash[:total_amazon_fee]              << [date, total_amazon_fee]
    data_hash[:total_taxes]                   << [date, total_taxes]
    data_hash[:total_promotions]              << [date, total_promotions]
    data_hash[:total_other_finances]          << [date, total_other_finances]
    data_hash[:total_gross_profit]            << [date, total_gross_profit.round(2)]
    data_hash[:total_net_profit]              << [date, total_net_profit.round(2)]
    data_hash[:total_units_sold]              << [date, total_units_sold]
    data_hash[:refund_units]                  << [date, refund_units]
    data_hash[:refund_sale]                   << [date, refund_sale]
    data_hash[:total_refund_sale_cost_price]  << [date, total_refund_sale_cost_price]
    data_hash[:total_refund_amazon_fee]       << [date, total_refund_amazon_fee]
    data_hash[:total_refund_promotions]       << [date, total_refund_promotions]
    data_hash[:total_refund_other_finances]   << [date, total_refund_other_finances]
  end

  private_class_method :create_data_hash, :add_data_attributes!
end
