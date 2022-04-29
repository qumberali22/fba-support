# frozen_string_literal: true

class GraphDataService
  FINANCIALS_WITH_SKU_STATS_SQL = <<-SQL.squish
    financials_data.fulfillment_channel AS fulfillment_channel,
    SUM(financials_data.total_orders) AS total_orders_count,
    MAX(financials_data.purchase_date) AS purchase_date, SUM(financials_data.total_income) AS total_income_sum,
    SUM(financials_data.total_amazon_fee) AS total_amazon_fee_sum, SUM(financials_data.total_taxes) AS total_taxes_sum,
    SUM(financials_data.total_promotions) AS total_promotions_sum, SUM(financials_data.total_other_finances + financials_data.total_taxes) AS total_other_finances_sum,
    SUM(financials_data.total_quantity) AS total_quantity_sum,
    SUM(financials_data.total_amazon_fee + financials_data.total_taxes + financials_data.total_promotions + financials_data.total_other_finances) AS total_fee_sum,
    SUM(financials_data.total_quantity * seller_skus.pack_count * seller_skus.cost) AS total_sale_cost_price,
    SUM(financials_data.cost) AS total_cost_sum,
    SUM(financials_data.packaging_fee) AS total_packaging_fee_sum
  SQL

  PREP_FEE_CALCULATION_SQL = <<-SQL.squish
    IF(inbound_shipment_items.quantity_shipped >= inbound_shipment_items.sold_quantity_added_to_work_orders, inbound_shipment_items.sold_quantity_added_to_work_orders, inbound_shipment_items.quantity_shipped) * seller_skus.prep_fee AS total_prep_fee
  SQL

  def self.generate(user, start_date = DateTime.now.beginning_of_month, end_date = DateTime.now.end_of_month, skip_from_calculation = false)
    financials = user.financials_data.where(FiltersService.purchase_date_query_string_for_financials(start_date, end_date)).left_outer_joins(:seller_sku).where("seller_skus.skip_from_calculation = ?", skip_from_calculation)
    data_hash = create_data_hash
    combined_hash = create_aggregated_hash

    return [data_hash, combined_hash] if financials.count.zero?

    prep_fee = InboundShipmentItem.joins(:sellersku, inbound_shipment: :shipment_invoice).where(shipment_invoices: { approval_date: start_date..end_date }).where(seller_sku_id: financials.pluck(:seller_sku_id)).select(PREP_FEE_CALCULATION_SQL).sum{ |e| e[:total_prep_fee].to_f }
    financials_with_sku_stats = financials.group(:fulfillment_channel).group('TO_DAYS(financials_data.purchase_date)').select(FINANCIALS_WITH_SKU_STATS_SQL)

    generate_combine_data(combined_hash, financials_with_sku_stats, prep_fee)
    grouped_data = financials_with_sku_stats.group_by { |f| f.purchase_date.to_date }

    (start_date..end_date).each do |date|
      financial_with_sku_stats_by_date = grouped_data.find { |data| data.first == date }

      if financial_with_sku_stats_by_date.present?
        financial_with_sku_stats_by_date = financial_with_sku_stats_by_date.last
        stats = financial_with_sku_stats_by_date.map { |stat| [stat[:total_sale_cost_price], stat[:total_orders_count], stat[:total_income_sum],  stat[:total_amazon_fee_sum], stat[:total_promotions_sum], stat[:total_other_finances_sum], stat[:total_quantity_sum], stat[:total_taxes_sum]] }.transpose.map { |x| x.reduce(:+) }
        total_net_profit = stats[2] - stats[0] + stats[3] + stats[4] + stats[5]
        total_gross_profit = stats[2] - stats[0]

        add_data_attributes!(
          data_hash,
          date: date.strftime('%Q').to_i,
          total_orders: stats[1],
          total_sale_amount: stats[2],
          total_sale_cost_price: stats[0],
          total_amazon_fee: stats[3].abs,
          total_taxes: stats[7].abs,
          total_promotions: stats[4].abs,
          total_other_finances: stats[5].abs,
          total_gross_profit: total_gross_profit,
          total_net_profit: total_net_profit,
          total_units_sold: stats[6]
        )
      else
        add_data_attributes!(data_hash, date: date.strftime('%Q').to_i)
      end
    end

    if user
      miscellaneous_charges = user.miscellaneous_charges.where(charged_at: start_date..end_date)
                                  .group(:channel).sum(:amount)

      combined_hash[:total_miscellaneous_charges_by_fba] = miscellaneous_charges['FBA'].to_f
      combined_hash[:total_miscellaneous_charges_by_fbm] = miscellaneous_charges['FBM'].to_f
      combined_hash[:total_miscellaneous_charges] = miscellaneous_charges['FBA'].to_f + miscellaneous_charges['FBM'].to_f

      combined_hash[:total_gross_profit_by_fbm] -= combined_hash[:total_miscellaneous_charges_by_fbm]
      combined_hash[:total_gross_profit_by_fba] -= combined_hash[:total_miscellaneous_charges_by_fba]
      combined_hash[:total_gross_profit] = combined_hash[:total_gross_profit_by_fbm] + combined_hash[:total_gross_profit_by_fba]

      combined_hash[:total_net_profit_by_fbm] -= combined_hash[:total_miscellaneous_charges_by_fbm]
      combined_hash[:total_net_profit_by_fba] -= combined_hash[:total_miscellaneous_charges_by_fba]
      combined_hash[:total_net_profit] = combined_hash[:total_net_profit_by_fbm] + combined_hash[:total_net_profit_by_fba]
    end

    [data_hash, combined_hash]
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
    financials_with_sku_stats = financials.left_outer_joins(:seller_sku).where('seller_skus.skip_from_calculation = ?', skip_from_calculation).group('TO_DAYS(financials_data.purchase_date)').select(FINANCIALS_WITH_SKU_STATS_SQL).to_a

    (start_date..end_date).each do |date|
      financial_with_sku_stats = financials_with_sku_stats.find { |stats| stats.purchase_date.to_date == date }
      if financial_with_sku_stats
        total_net_profit = ((financial_with_sku_stats.total_income_sum - financial_with_sku_stats.total_fee_sum.abs) - financial_with_sku_stats.total_sale_cost_price)
        @data_array << { date: date, total_sale_amount: financial_with_sku_stats.total_income_sum, total_gross_profit: (financial_with_sku_stats.total_income_sum - financial_with_sku_stats.total_sale_cost_price), total_net_profit: total_net_profit, percentage_profit: (total_net_profit/financial_with_sku_stats.total_income_sum) * 100}
      end
    end
    @data_array
  end

  def self.generate_combine_data(combined_hash, financials_with_sku_stats, prep_fee)
    financials_by_fbm = financials_with_sku_stats.select { |stats| stats[:fulfillment_channel] != 'AMAZON_NA' }
    financials_by_fba = financials_with_sku_stats.select { |stats| stats[:fulfillment_channel] == 'AMAZON_NA' }

    stats_by_fbm = financials_by_fbm.map { |stat| [stat[:total_sale_cost_price], stat[:total_orders_count], stat[:total_income_sum],  stat[:total_amazon_fee_sum], stat[:total_promotions_sum], stat[:total_other_finances_sum], stat[:total_quantity_sum], stat[:total_taxes_sum], stat[:total_cost_sum].to_f, stat[:total_packaging_fee_sum].to_f] }.transpose.map { |x| x.reduce(:+) }
    stats_by_fba = financials_by_fba.map { |stat| [stat[:total_sale_cost_price], stat[:total_orders_count], stat[:total_income_sum],  stat[:total_amazon_fee_sum], stat[:total_promotions_sum], stat[:total_other_finances_sum], stat[:total_quantity_sum], stat[:total_taxes_sum]] }.transpose.map { |x| x.reduce(:+) }

    combined_hash[:total_units_sold_by_fbm] = stats_by_fbm[6] || 0
    combined_hash[:total_units_sold_by_fba] = stats_by_fba[6] || 0
    combined_hash[:total_units_sold] = combined_hash[:total_units_sold_by_fbm] + combined_hash[:total_units_sold_by_fba]

    combined_hash[:total_sale_costs_by_fbm] = (stats_by_fbm[0].to_f + stats_by_fbm[8].to_f) || 0
    combined_hash[:total_sale_costs_by_fba] = stats_by_fba[0] || 0
    combined_hash[:total_sale_costs] = combined_hash[:total_sale_costs_by_fbm] + combined_hash[:total_sale_costs_by_fba]

    combined_hash[:total_orders_by_fbm] = stats_by_fbm[1] || 0
    combined_hash[:total_orders_by_fba] = stats_by_fba[1] || 0
    combined_hash[:total_orders] = combined_hash[:total_orders_by_fbm] + combined_hash[:total_orders_by_fba]

    combined_hash[:total_sales_by_fbm] = stats_by_fbm[2] || 0
    combined_hash[:total_sales_by_fba] = stats_by_fba[2] || 0
    combined_hash[:total_sales] = combined_hash[:total_sales_by_fbm] + combined_hash[:total_sales_by_fba]

    combined_hash[:total_amazon_fees_by_fbm] = stats_by_fbm[3] || 0
    combined_hash[:total_amazon_fees_by_fba] = stats_by_fba[3] || 0
    combined_hash[:total_amazon_fees] = combined_hash[:total_amazon_fees_by_fbm] +
                                        combined_hash[:total_amazon_fees_by_fba]

    combined_hash[:total_promotions_by_fbm] = stats_by_fbm[4] || 0
    combined_hash[:total_promotions_by_fba] = stats_by_fba[4] || 0
    combined_hash[:total_promotions] = combined_hash[:total_promotions_by_fbm] + combined_hash[:total_promotions_by_fba]

    combined_hash[:total_other_finances_by_fbm] = stats_by_fbm[5] || 0
    combined_hash[:total_other_finances_by_fba] = stats_by_fba[5] || 0
    combined_hash[:total_other_finances] = combined_hash[:total_other_finances_by_fbm] +
                                           combined_hash[:total_other_finances_by_fba]
    combined_hash[:total_prep_fee_by_fbm] = stats_by_fbm[9] || 0
    combined_hash[:total_prep_fee_by_fba] = prep_fee
    combined_hash[:total_prep_fee] = prep_fee.to_f + combined_hash[:total_prep_fee_by_fbm]

    combined_hash[:total_net_profit_by_fbm] =  combined_hash[:total_sales_by_fbm] -
                                               combined_hash[:total_sale_costs_by_fbm] +
                                               combined_hash[:total_amazon_fees_by_fbm] +
                                               combined_hash[:total_promotions_by_fbm] +
                                               combined_hash[:total_other_finances_by_fbm]
    combined_hash[:total_net_profit_by_fba] =  combined_hash[:total_sales_by_fba] -
                                               combined_hash[:total_sale_costs_by_fba] -
                                               combined_hash[:total_prep_fee] +
                                               combined_hash[:total_amazon_fees_by_fba] +
                                               combined_hash[:total_promotions_by_fba] +
                                               combined_hash[:total_other_finances_by_fba]
    combined_hash[:total_net_profit] = combined_hash[:total_net_profit_by_fbm] + combined_hash[:total_net_profit_by_fba]

    combined_hash[:total_gross_profit_by_fbm] = combined_hash[:total_sales_by_fbm] - combined_hash[:total_sale_costs_by_fbm]
    combined_hash[:total_gross_profit_by_fba] = combined_hash[:total_sales_by_fba] - combined_hash[:total_sale_costs_by_fba] - combined_hash[:total_prep_fee]
    combined_hash[:total_gross_profit] = combined_hash[:total_gross_profit_by_fbm] + combined_hash[:total_gross_profit_by_fba]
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

  def self.create_aggregated_hash
    {
      total_sale_costs: 0,
      total_sale_costs_by_fbm: 0,
      total_sale_costs_by_fba: 0,
      total_orders: 0,
      total_orders_by_fbm: 0,
      total_orders_by_fba: 0,
      total_sales: 0,
      total_sales_by_fbm: 0,
      total_sales_by_fba: 0,
      total_amazon_fees: 0,
      total_amazon_fees_by_fbm: 0,
      total_amazon_fees_by_fba: 0,
      total_promotions: 0,
      total_promotions_by_fbm: 0,
      total_promotions_by_fba: 0,
      total_other_finances: 0,
      total_other_finances_by_fbm: 0,
      total_other_finances_by_fba: 0,
      total_net_profit: 0,
      total_net_profit_by_fbm: 0,
      total_net_profit_by_fba: 0,
      total_gross_profit: 0,
      total_gross_profit_by_fbm: 0,
      total_gross_profit_by_fba: 0,
      total_units_sold: 0,
      total_units_sold_by_fbm: 0,
      total_units_sold_by_fba: 0,
      total_miscellaneous_charges: 0,
      total_miscellaneous_charges_by_fbm: 0,
      total_miscellaneous_charges_by_fba: 0,
      total_prep_fee: 0,
      total_prep_fee_by_fbm: 0,
      total_prep_fee_by_fba: 0
    }
  end

  def self.add_data_attributes!(data_hash,
                                date:,
                                total_orders: 0,
                                total_sale_amount: 0.0,
                                total_sale_cost_price: 0.0,
                                total_amazon_fee: 0.0,
                                total_taxes: 0.0,
                                total_promotions: 0.0,
                                total_other_finances: 0.0, total_gross_profit: 0.0, total_net_profit: 0.0, total_units_sold: 0.0)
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
  end

  private_class_method :create_data_hash, :add_data_attributes!
end
