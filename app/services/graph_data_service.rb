# frozen_string_literal: true

class GraphDataService
  FINANCIALS_WITH_SKU_STATS_SQL = <<-SQL.squish
    seller_skus.fulfillment_channel AS fulfillment_channel,
    SUM(financials_data.total_orders) AS total_orders_count,
    MAX(financials_data.purchase_date) AS purchase_date, SUM(financials_data.total_income) AS total_income_sum,
    SUM(financials_data.total_amazon_fee) AS total_amazon_fee_sum, SUM(financials_data.total_taxes) AS total_taxes_sum,
    SUM(financials_data.total_promotions) AS total_promotions_sum, SUM(financials_data.total_other_finances) AS total_other_finances_sum,
    SUM(financials_data.total_quantity) AS total_quantity_sum,
    SUM(financials_data.total_amazon_fee + financials_data.total_taxes + financials_data.total_promotions + financials_data.total_other_finances) AS total_fee_sum,
    SUM(financials_data.total_quantity * seller_skus.pack_count * seller_skus.cost) AS total_sale_cost_price
  SQL

  def self.generate(financials, start_date = DateTime.now.beginning_of_month, end_date = DateTime.now.end_of_month, skip_from_calculation = false)
    data_hash = create_data_hash
    return if financials.count.zero?

    financials_with_skus = financials.left_outer_joins(:seller_sku).where("seller_skus.skip_from_calculation = ?", skip_from_calculation)
    financials_with_sku_stats = financials_with_skus.group(:seller_sku_id).group('TO_DAYS(financials_data.purchase_date)').select(FINANCIALS_WITH_SKU_STATS_SQL).to_a

    aggregated_data_hash = {
      total_sale_costs: 0,
      total_orders: 0,
      total_sales: 0,
      total_amazon_fees: 0,
      total_promotions: 0,
      total_other_finances: 0,
      total_net_profit: 0,
      total_gross_profit: 0,
      total_units_sold: 0
      }

    total_orders = 0
    (start_date..end_date).each do |date|

      financial_with_sku_stats = financials_with_sku_stats.select { |stats| stats.purchase_date.to_date == date }

      if financial_with_sku_stats

        financial_with_sku_stats_by_fbm = financial_with_sku_stats.select{|stats| stats[:fulfillment_channel] != "AMAZON_NA"}
        financial_with_sku_stats_by_fba = financial_with_sku_stats.select{|stats| stats[:fulfillment_channel] == "AMAZON_NA"}

        total_sale_cost_price_fulfilled_by_merchant = financial_with_sku_stats_by_fbm.sum(&:total_sale_cost_price)
        total_sale_cost_price_fulfilled_by_amazon = financial_with_sku_stats_by_fba.sum(&:total_sale_cost_price)
        aggregated_data_hash[:total_sale_costs] += total_sale_cost_price_fulfilled_by_amazon + total_sale_cost_price_fulfilled_by_merchant

        total_orders_by_fbm = financial_with_sku_stats_by_fbm.sum(&:total_orders_count)
        total_orders_by_fba = financial_with_sku_stats_by_fba.sum(&:total_orders_count)
        aggregated_data_hash[:total_orders] += total_orders_by_fbm + total_orders_by_fba

        total_sale_amount_by_fbm = financial_with_sku_stats_by_fbm.sum(&:total_income_sum)
        total_sale_amount_by_fba = financial_with_sku_stats_by_fba.sum(&:total_income_sum)
        aggregated_data_hash[:total_sales] += total_sale_amount_by_fbm + total_sale_amount_by_fba

        total_amazon_fee_by_fbm = financial_with_sku_stats_by_fbm.sum(&:total_amazon_fee_sum)
        total_amazon_fee_by_fba =  financial_with_sku_stats_by_fba.sum(&:total_amazon_fee_sum)
        aggregated_data_hash[:total_amazon_fees] += total_amazon_fee_by_fbm + total_amazon_fee_by_fba

        total_promotions_by_fbm =  financial_with_sku_stats_by_fbm.sum(&:total_promotions_sum)
        total_promotions_by_fba =  financial_with_sku_stats_by_fba.sum(&:total_promotions_sum)
        aggregated_data_hash[:total_promotions] += total_promotions_by_fbm + total_promotions_by_fba

        total_other_finances_by_fbm = financial_with_sku_stats_by_fbm.sum(&:total_other_finances_sum)
        total_other_finances_by_fba = financial_with_sku_stats_by_fba.sum(&:total_other_finances_sum)
        aggregated_data_hash[:total_other_finances] += total_other_finances_by_fbm + total_other_finances_by_fba

        total_net_profit_by_fbm = (total_sale_amount_by_fbm - financial_with_sku_stats_by_fbm.sum(&:total_fee_sum).abs - total_sale_cost_price_fulfilled_by_merchant)
        total_net_profit_by_fba = (total_sale_amount_by_fba - financial_with_sku_stats_by_fba.sum(&:total_fee_sum).abs - total_sale_cost_price_fulfilled_by_amazon)
        aggregated_data_hash[:total_net_profit] += total_net_profit_by_fbm + total_net_profit_by_fba

        total_gross_profit_by_fbm = (total_sale_amount_by_fbm - total_sale_cost_price_fulfilled_by_merchant)
        total_gross_profit_by_fba = (total_sale_amount_by_fba - total_sale_cost_price_fulfilled_by_amazon)
        aggregated_data_hash[:total_gross_profit] +=  total_gross_profit_by_fbm + total_gross_profit_by_fba

        total_units_sold_by_fbm = financial_with_sku_stats_by_fbm.sum(&:total_quantity_sum)
        total_units_sold_by_fba = financial_with_sku_stats_by_fba.sum(&:total_quantity_sum)
        aggregated_data_hash[:total_units_sold] += total_units_sold_by_fbm + total_units_sold_by_fba

        add_data_attributes!(
          data_hash,
          date: date.strftime('%Q').to_i,
          total_orders_by_fbm: total_orders_by_fbm,
          total_orders_by_fba: total_orders_by_fba,

          total_sale_amount_by_fbm: total_sale_amount_by_fbm,
          total_sale_amount_by_fba: total_sale_amount_by_fba,

          total_sale_cost_price_by_fbm: total_sale_cost_price_fulfilled_by_merchant,
          total_sale_cost_price_by_fba: total_sale_cost_price_fulfilled_by_amazon,

          total_amazon_fee_by_fbm: total_amazon_fee_by_fbm,
          total_amazon_fee_by_fba: total_net_profit_by_fbm,

          total_taxes: financial_with_sku_stats.sum(&:total_taxes_sum),

          total_promotions_by_fbm: total_promotions_by_fbm,
          total_promotions_by_fba: total_promotions_by_fba,

          total_other_finances_by_fbm: total_other_finances_by_fbm,
          total_other_finances_by_fba: total_other_finances_by_fba,

          total_gross_profit_by_fbm: total_gross_profit_by_fbm,
          total_gross_profit_by_fba: total_gross_profit_by_fba,

          total_net_profit_by_fbm: total_net_profit_by_fbm,
          total_net_profit_by_fba: total_net_profit_by_fba,

          total_units_sold_by_fbm: total_units_sold_by_fbm,
          total_units_sold_by_fba: total_units_sold_by_fba)
      else
        add_data_attributes!(data_hash, date: date.strftime('%Q').to_i)
      end
    end
    data_hash, aggregated_data_hash
  end

  def self.calculate_product_cost_for_merchant(skus, start_date, end_date, skip_from_calculation = false)
    total_pack_cost = 0
    SellerSku.where(sku: skus, skip_from_calculation: skip_from_calculation).each do |seller_sku|
      total_pack_cost += seller_sku.merchant_pack_cost(start_date, end_date)
    end
    total_pack_cost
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
      total_orders_by_fbm:[],
      total_orders_by_fba:[],
      total_sale_amount_by_fbm: [],
      total_sale_amount_by_fba: [],
      total_sale_cost_price_by_fbm: [],
      total_sale_cost_price_by_fba: [],
      total_amazon_fee_by_fbm: [],
      total_amazon_fee_by_fba: [],
      total_taxes: [],
      total_promotions_by_fbm: [],
      total_promotions_by_fba: [],
      total_other_finances_by_fbm: [],
      total_other_finances_by_fba: [],
      total_gross_profit_by_fbm: [],
      total_gross_profit_by_fba: [],
      total_net_profit_by_fbm: [],
      total_net_profit_by_fba: [],
      total_units_sold_by_fbm: [],
      total_units_sold_by_fba: []
    }
  end

  def self.add_data_attributes!(data_hash,
                                date:,
                                total_orders_by_fbm: 0, total_orders_by_fba: 0,
                                total_sale_amount_by_fbm: 0.0, total_sale_amount_by_fba: 0.0,
                                total_sale_cost_price_by_fbm: 0.0, total_sale_cost_price_by_fba: 0.0,
                                total_amazon_fee_by_fbm: 0.0, total_amazon_fee_by_fba: 0.0,
                                total_taxes: 0.0,
                                total_promotions_by_fbm: 0.0, total_promotions_by_fba: 0.0,
                                total_other_finances_by_fbm: 0.0, total_other_finances_by_fba: 0.0,
                                total_gross_profit_by_fbm: 0.0, total_gross_profit_by_fba: 0.0,
                                total_net_profit_by_fbm: 0.0, total_net_profit_by_fba: 0.0,
                                total_units_sold_by_fbm: 0.0, total_units_sold_by_fba: 0.0)
    data_hash[:total_orders_by_fbm]                  << [date, total_orders_by_fbm]
    data_hash[:total_orders_by_fba]                  << [date, total_orders_by_fba]
    data_hash[:total_sale_amount_by_fbm]             << [date, total_sale_amount_by_fbm]
    data_hash[:total_sale_amount_by_fba]             << [date, total_sale_amount_by_fba]
    data_hash[:total_sale_cost_price_by_fbm]         << [date, total_sale_cost_price_by_fbm]
    data_hash[:total_sale_cost_price_by_fba]         << [date, total_sale_cost_price_by_fba]
    data_hash[:total_amazon_fee_by_fbm]              << [date, total_amazon_fee_by_fbm]
    data_hash[:total_amazon_fee_by_fba]              << [date, total_amazon_fee_by_fba]
    data_hash[:total_taxes]                          << [date, total_taxes]
    data_hash[:total_promotions_by_fbm]              << [date, total_promotions_by_fbm]
    data_hash[:total_promotions_by_fba]              << [date, total_promotions_by_fba]
    data_hash[:total_other_finances_by_fbm]          << [date, total_other_finances_by_fbm]
    data_hash[:total_other_finances_by_fba]          << [date, total_other_finances_by_fba]
    data_hash[:total_gross_profit_by_fbm]            << [date, total_gross_profit_by_fbm.round(2)]
    data_hash[:total_gross_profit_by_fba]            << [date, total_gross_profit_by_fba.round(2)]
    data_hash[:total_net_profit_by_fbm]              << [date, total_net_profit_by_fbm.round(2)]
    data_hash[:total_net_profit_by_fba]              << [date, total_net_profit_by_fba.round(2)]
    data_hash[:total_units_sold_by_fbm]              << [date, total_units_sold_by_fbm]
    data_hash[:total_units_sold_by_fba]              << [date, total_units_sold_by_fba]
  end

  private_class_method :create_data_hash, :add_data_attributes!
end
