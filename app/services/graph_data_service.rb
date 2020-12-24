# frozen_string_literal: true

class GraphDataService
  FINANCIALS_WITH_SKU_STATS_SQL = <<-SQL.squish
    SUM(financials_data.total_orders) AS total_orders_count,
    MAX(financials_data.purchase_date) AS purchase_date, SUM(financials_data.total_income) AS total_income_sum,
    SUM(financials_data.total_amazon_fee) AS total_amazon_fee_sum, SUM(financials_data.total_taxes) AS total_taxes_sum,
    SUM(financials_data.total_promotions) AS total_promotions_sum, SUM(financials_data.total_other_finances) AS total_other_finances_sum,
    SUM(financials_data.total_quantity) AS total_quantity_sum,
    SUM(financials_data.total_amazon_fee + financials_data.total_taxes + financials_data.total_promotions + financials_data.total_other_finances) AS total_fee_sum,
    SUM(financials_data.total_quantity * seller_skus.pack_count * seller_skus.cost) AS total_sale_cost_price
  SQL

  def self.generate(financial_data, start_date = DateTime.now.beginning_of_month, end_date = DateTime.now.end_of_month, skip_from_calculation = false)
    data_hash = create_data_hash
    return if financial_data.count.zero?

    financials = financial_data.where(FiltersService.purchase_date_query_string_for_financials(start_date, end_date))
    financials_with_sku_stats = financials.left_outer_joins(:seller_sku).where("seller_skus.skip_from_calculation = ?", skip_from_calculation).group('TO_DAYS(financials_data.purchase_date)').select(FINANCIALS_WITH_SKU_STATS_SQL).to_a

    (start_date..end_date).each do |date|

      financial_with_sku_stats = financials_with_sku_stats.find { |stats| stats.purchase_date.to_date == date }
      date = date.strftime('%Q').to_i

      if financial_with_sku_stats
        total_net_profit = ((financial_with_sku_stats.total_income_sum - financial_with_sku_stats.total_fee_sum.abs) - financial_with_sku_stats.total_sale_cost_price)

        add_data_attributes!(data_hash, date: date, total_orders: financial_with_sku_stats.total_orders_count,
                                        total_sale_amount: financial_with_sku_stats.total_income_sum,
                                        total_sale_cost_price: financial_with_sku_stats.total_sale_cost_price.to_f,
                                        total_amazon_fee: financial_with_sku_stats.total_amazon_fee_sum.abs,
                                        total_taxes: financial_with_sku_stats.total_taxes_sum.abs,
                                        total_promotions: financial_with_sku_stats.total_promotions_sum.abs,
                                        total_other_finances: financial_with_sku_stats.total_other_finances_sum.abs,
                                        total_gross_profit: (financial_with_sku_stats.total_income_sum - financial_with_sku_stats.total_sale_cost_price),
                                        total_net_profit: total_net_profit,
                                        total_units_sold: financial_with_sku_stats.total_quantity_sum)
      else
        add_data_attributes!(data_hash, date: date)
      end
    end
    data_hash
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
      total_units_sold: []
    }
  end

  def self.add_data_attributes!(data_hash, date:, total_orders: 0, total_sale_amount: 0.0,
                                total_sale_cost_price: 0.0, total_amazon_fee: 0.0, total_taxes: 0.0, total_promotions: 0.0,
                                total_other_finances: 0.0, total_gross_profit: 0.0, total_net_profit: 0.0, total_units_sold: 0.0)
    data_hash[:total_orders]          << [date, total_orders]
    data_hash[:total_sale_amount]     << [date, total_sale_amount]
    data_hash[:total_sale_cost_price] << [date, total_sale_cost_price]
    data_hash[:total_amazon_fee]      << [date, total_amazon_fee]
    data_hash[:total_taxes]           << [date, total_taxes]
    data_hash[:total_promotions]      << [date, total_promotions]
    data_hash[:total_other_finances]  << [date, total_other_finances]
    data_hash[:total_gross_profit]    << [date, total_gross_profit.round(2)]
    data_hash[:total_net_profit]      << [date, total_net_profit.round(2)]
    data_hash[:total_units_sold]      << [date, total_units_sold]
  end

  private_class_method :create_data_hash, :add_data_attributes!
end
