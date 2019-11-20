class GenerateCombinedDataService
  def initialize(user_id = nil, start_date = (Time.now - 3.months), end_date = nil) # 3 Months to one year after generation of all data
    @columns = [:asin, :sku, :purchase_date, :total_amazon_fee,
                :total_sale_price_profit, :total_buy_box_profit,
                :total_income, :total_orders, :total_taxes,
                :total_promotions, :total_other_finances]

    @date_range = []
    user = User.find_by(id: user_id)
    @financial_events = user.financial_events.where.not(amazon_order_id: nil).where(FiltersService.purchase_date_query_string_for_events(start_date, Time.now)).where(reconcile_status: ["pending", "in_progress"])
    @skus = SellerSku.where(id: @financial_events.map(&:seller_sku_id))

    start_date = start_date.to_time
    while(start_date < Time.now)
      @date_range << {start_date: start_date.beginning_of_day, end_date: start_date.end_of_day}
      start_date += 1.day
    end
  end

  def generate_data
    @date_range.each do |range|
      @values = []
      skus_sold_between_range = @financial_events.where(FiltersService.purchase_date_query_string_for_events(range[:start_date].to_date, range[:start_date].to_date)).map(&:seller_sku_id)
      seller_skus = SellerSku.where(sku: skus_sold_between_range.uniq)
      next unless seller_skus.present?
      seller_skus.each do |seller_sku|
        financial_events = seller_sku.financial_events.where.not(amazon_order_id: nil).where(FiltersService.purchase_date_query_string_for_events(range[:start_date].to_date, range[:start_date].to_date))
        financial_events.update_all(reconcile_status: "done")
        orders = financial_events.map(&:amazon_order_id).uniq
        @values << [
          seller_sku.vendorasin.asin,
          seller_sku.sku,
          range[:start_date],
          financial_events.total_amount_for_financials.sum('amount').round(2),
          seller_sku.total_amount_for('sale_price_profit', orders.count),
          seller_sku.total_amount_for('buy_box_profit', orders.count),
          financial_events.principal.sum(:amount),
          financial_events.sum(:quantity),
          financial_events.total_tax_for_financials.sum('amount').round(2),
          financial_events.promotional_for_financials.sum('amount').round(2),
          financial_events.others_for_financials.sum('amount').round(2)
        ]
      end
      FinancialsDatum.import(
        @columns,
        @values,
        on_duplicate_key_update: [:total_amazon_fee,
                                  :total_sale_price_profit,
                                  :total_buy_box_profit,
                                  :total_income,
                                  :total_orders,
                                  :total_taxes,
                                  :total_promotions,
                                  :total_other_finances
                                  ])
    end
  end
end
