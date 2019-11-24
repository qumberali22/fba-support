class GraphDataService

  def self.generate(financial_data, start_date = DateTime.now.beginning_of_month, end_date = DateTime.now.end_of_month)
    data_hash = {}
    data_hash[:total_orders] = []
    data_hash[:total_sale_amount] = []
    data_hash[:total_sale_cost_price] = []
    data_hash[:total_amazon_fee] = []
    data_hash[:total_taxes] = []
    data_hash[:total_promotions] = []
    data_hash[:total_other_finances] = []
    data_hash[:total_gross_profit] = []
    data_hash[:total_net_profit] = []
    data_hash[:total_units_sold] = []
    return if financial_data.count == 0
    (start_date..end_date).each do |date|
      skus_between_dates = financial_data.where(FiltersService.purchase_date_query_string_for_financials(date, date)).pluck(:sku)

      financials = financial_data.where(sku: skus_between_dates).where(FiltersService.purchase_date_query_string_for_financials(date, date))
      data_hash[:total_orders] << [date.strftime("%Q").to_i, financial_data.count(:total_orders)]
      data_hash[:total_sale_amount] << [date.strftime("%Q").to_i, financials.sum(:total_income)]
      data_hash[:total_sale_cost_price] << [date.strftime("%Q").to_i, financials.left_outer_joins(:seller_sku).sum('total_quantity * seller_skus.cost').to_f]
      data_hash[:total_amazon_fee] << [date.strftime("%Q").to_i, (financials.sum('total_amazon_fee')).abs]
      data_hash[:total_taxes] << [date.strftime("%Q").to_i, (financials.sum('total_taxes')).abs]
      data_hash[:total_promotions] << [date.strftime("%Q").to_i, (financials.sum('total_promotions')).abs]
      data_hash[:total_other_finances] << [date.strftime("%Q").to_i, (financials.sum('total_other_finances')).abs]
      data_hash[:total_gross_profit] << [date.strftime("%Q").to_i, financials.total_gross_profit_between]
      data_hash[:total_net_profit] << [date.strftime("%Q").to_i, financials.total_net_profit_between]
      data_hash[:total_units_sold] << [date.strftime("%Q").to_i, financial_data.sum(:total_quantity)]
    end
    data_hash
  end

end
