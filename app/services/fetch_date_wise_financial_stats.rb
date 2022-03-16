class FetchDateWiseFinancialStats

  FINANCIALS_STATS_FOR_INVOICES_SQL = <<-SQL.squish
    SUM(financials_data.total_orders) AS total_orders_count,
    SUM(financials_data.total_quantity) AS total_quantity_sum, SUM(financials_data.total_income) AS total_income_sum,
    SUM(financials_data.total_amazon_fee) AS total_amazon_fee_sum, SUM(financials_data.total_taxes) AS total_taxes_sum,
    SUM(financials_data.total_promotions) AS total_promotions_sum, SUM(financials_data.total_other_finances) AS total_other_finances_sum,
    SUM(financials_data.total_amazon_fee + financials_data.total_taxes + financials_data.total_promotions + financials_data.total_other_finances) AS total_fee_sum,
    SUM(financials_data.refund_total_amazon_fee + financials_data.refund_total_taxes + financials_data.refund_total_promotions + financials_data.refund_total_other_finances) AS total_refund_fee_sum,
    SUM(financials_data.total_quantity * (seller_skus.pack_count * seller_skus.cost)) AS total_sale_cost_price,
    SUM(financials_data.refund_units) AS total_refund_units_sum, SUM(financials_data.refund_sale) AS total_refund_sale_sum,
    SUM(financials_data.refund_units * (seller_skus.pack_count * seller_skus.cost)) AS total_refund_sale_cost_price,
    SUM(financials_data.refund_total_amazon_fee) AS total_refund_amazon_fee_sum, SUM(financials_data.refund_total_taxes) AS total_refund_taxes_sum,
    SUM(financials_data.refund_total_promotions) AS total_refund_promotions_sum, SUM(financials_data.refund_total_other_finances) AS total_refund_other_finances_sum
  SQL

  def initialize(days=30)
    @days = days.to_i
  end

  def last_n_days_stats(users_ids)
    return {stats: {profit_data: [], units_sold_data: [], sales_amount_data: []}, avg_units_sold: 0, avg_profit: 0} unless users_ids.present?
    stats = {}
    profit_data, units_sold_data, sales_amount_data = [], [], []
    (1..@days).reverse_each do |i|
      start_date = i.days.ago.beginning_of_day
      end_date = i.days.ago.end_of_day
      query = FiltersService.purchase_date_query_string_for_financials(start_date, end_date)
      users_financials_data = FinancialsDatum.where(user_id: users_ids).left_outer_joins(:seller_sku).where(seller_skus: {skip_from_calculation: false, status: %w[Active Inactive]}).where(query)
      prep_fee = 0
      old_date = users_financials_data.order("purchase_date DESC").last&.purchase_date || Time.now
      users_financials_data.group(:sku).select("financials_data.id, financials_data.sku, SUM(financials_data.total_quantity) as amz_quantity").each do |f_data|
        work_orders_quantity = OutboundShipment.where.not(shipment_id: nil).joins(vendoritem: :seller_sku).where("seller_skus.sku = ? AND outbound_shipments.created_at > ?", f_data[:sku], old_date - 1.month).sum(:case_qty)
        prep_fee += SellerSku.find_by(sku: f_data[:sku])&.prep_fee.to_f * (f_data[:amz_quantity] >= work_orders_quantity ? work_orders_quantity : f_data[:amz_quantity])
      end
      date = i.days.ago.to_date.strftime('%Q').to_i
      aggregate_data = aggregate_data_hash(users_financials_data.select(FINANCIALS_STATS_FOR_INVOICES_SQL).first, prep_fee)
      profit_data << [date, aggregate_data[:sales_price_profit]]
      units_sold_data << [date, aggregate_data[:total_units_sold]]
      sales_amount_data << [date, aggregate_data[:total_sale_amount]]
    end

    stats[:profit_data] = profit_data
    stats[:units_sold_data] = units_sold_data
    stats[:sales_amount_data] = sales_amount_data

    avg_units_sold = units_sold_data.transpose.map {|x| x.reduce(:+)}[1]/users_ids.count
    avg_profit = profit_data.transpose.map {|x| x.reduce(:+)}[1]/users_ids.count
    {stats: stats, avg_units_sold: avg_units_sold, avg_profit: avg_profit}
  end

  def aggregate_data_hash(financials_with_sku_stats, prep_fee)
    total_net_profit = financials_with_sku_stats&.total_income_sum.to_f - financials_with_sku_stats&.total_fee_sum.to_f.abs
    total_net_profit = (total_net_profit - financials_with_sku_stats&.total_sale_cost_price.to_f).round(2)
    sales_price_profit = financials_with_sku_stats&.total_income_sum.to_f - financials_with_sku_stats&.total_sale_cost_price.to_f + financials_with_sku_stats&.total_amazon_fee_sum.to_f + financials_with_sku_stats&.total_promotions_sum.to_f - prep_fee
    {
      total_units_sold: financials_with_sku_stats&.total_quantity_sum.to_i,
      total_sale_amount: financials_with_sku_stats&.total_income_sum.to_f,
      total_sale_cost_price: financials_with_sku_stats&.total_sale_cost_price.to_f,
      total_amazon_fee: financials_with_sku_stats&.total_amazon_fee_sum.to_f,
      total_promotions: financials_with_sku_stats&.total_promotions_sum.to_f,
      total_other_finances: financials_with_sku_stats&.total_other_finances_sum.to_f,
      total_gross_profit: (financials_with_sku_stats&.total_income_sum.to_f - financials_with_sku_stats&.total_sale_cost_price.to_f).round(2),
      total_net_profit: total_net_profit,
      sales_price_profit: sales_price_profit,
      refund_units: financials_with_sku_stats&.total_refund_units_sum,
      refund_sale: financials_with_sku_stats&.total_refund_sale_sum
    }
  end
end
