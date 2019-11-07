class GraphDataService

  def self.generate(inventories, orders, financial_data, start_date = DateTime.now.beginning_of_month, end_date = DateTime.now.end_of_month)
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
    # return if inventories.count == 0 and orders.count == 0 and financial_data.count == 0
    (start_date..end_date).each do |date|
      skus_between_dates = inventories.where(FiltersService.purchase_date_query_string(date, date))
      orders_between_dates = orders.where(FiltersService.purchase_date_query_string(date, date))
      financials = financial_data.where(sku: skus_between_dates.map(&:sku)).where(FiltersService.purchase_date_query_string_for_financials(date, date))
      data_hash[:total_orders] << [date.strftime("%Q").to_i, orders_between_dates.joins(:mws_order_items).count]
      data_hash[:total_sale_amount] << [date.strftime("%Q").to_i, orders_between_dates.joins(:mws_order_items).sum('mws_order_items.item_price').to_f]
      data_hash[:total_sale_cost_price] << [date.strftime("%Q").to_i, skus_between_dates.sum('mws_order_items.quantity * cost').to_f]
      data_hash[:total_amazon_fee] << [date.strftime("%Q").to_i, (financials.sum('total_amazon_fee')).abs]
      data_hash[:total_taxes] << [date.strftime("%Q").to_i, (financials.sum('total_taxes')).abs]
      data_hash[:total_promotions] << [date.strftime("%Q").to_i, (financials.sum('total_promotions')).abs]
      data_hash[:total_other_finances] << [date.strftime("%Q").to_i, (financials.sum('total_other_finances')).abs]
      data_hash[:total_gross_profit] << [date.strftime("%Q").to_i, skus_between_dates.total_gross_profit_between(date.beginning_of_day, date.end_of_day)]
      data_hash[:total_net_profit] << [date.strftime("%Q").to_i, skus_between_dates.total_net_profit_between(financials, date.beginning_of_day, date.end_of_day)]
      data_hash[:total_units_sold] << [date.strftime("%Q").to_i, orders_between_dates.joins(:mws_order_items).sum("mws_order_items.quantity")]
    end
    data_hash
  end

end
