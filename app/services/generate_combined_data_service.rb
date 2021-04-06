class GenerateCombinedDataService
  def initialize(user_id = nil, start_date = (Time.now - 3.months), end_date = Time.now) # 3 Months to one year after generation of all data
    @columns = [:asin, :sku, :purchase_date, :total_amazon_fee,
                :total_sale_price_profit, :total_buy_box_profit,
                :total_income, :total_orders, :total_taxes,
                :total_promotions, :total_other_finances,
                :user_id, :seller_sku_id, :total_quantity,
                :refund_sale, :refund_units, :refund_total_amazon_fee,
                :refund_total_orders, :refund_total_taxes,
                :refund_total_promotions, :refund_total_other_finances]

    @date_range = []
    @user = User.find_by(id: user_id)
    start_date = start_date.to_date
    end_date = end_date.to_date
    @financial_events = @user.financial_events.where.not(amazon_order_id: nil).where(FiltersService.purchase_date_query_string_for_events(start_date, end_date)).where(reconcile_status: "pending")
    @skus = SellerSku.where(id: @financial_events.map(&:seller_sku_id))

    (start_date.to_date..end_date.to_date).each do |date|
      @date_range << {start_date: date.beginning_of_day, end_date: date.end_of_day}
    end
  end

  def generate_data
    @values = []
    @date_range.each do |range|
      skus_sold_between_range = @financial_events.where(FiltersService.purchase_date_query_string_for_events(range[:start_date].to_date, range[:start_date].to_date)).pluck(:seller_sku_id) - [nil]
      seller_skus = SellerSku.where(id: skus_sold_between_range.uniq)
      next unless seller_skus.present?
      seller_skus.each do |seller_sku|
        financial_events = seller_sku.financial_events.where(user_id: @user.id).where.not(amazon_order_id: nil).where(FiltersService.purchase_date_query_string_for_events(range[:start_date].to_date, range[:start_date].to_date))
        financial_events.update_all(reconcile_status: "done")
        orders = financial_events.count("DISTINCT amazon_order_id")
        @values << [
          seller_sku.vendorasin.try(:asin),
          seller_sku.sku,
          range[:start_date],
          financial_events.total_amount_for_financials.sum('amount').round(2),
          seller_sku.total_amount_for('sale_price_profit', orders),
          seller_sku.total_amount_for('buy_box_profit', orders),
          financial_events.principal.sum(:amount),
          financial_events.principal.count("DISTINCT amazon_order_id"),
          financial_events.total_tax_for_financials.sum('amount').round(2),
          financial_events.promotional_for_financials.sum('amount').round(2),
          financial_events.others_for_financials.sum('amount').round(2),
          @user.id,
          seller_sku.id,
          financial_events.principal.sum(:quantity),
          financial_events.refund_principal.sum(:amount),
          financial_events.refund_principal.sum(:quantity),
          financial_events.refund_total_amount_for_financials.sum('amount').round(2),
          financial_events.refund_principal.count("DISTINCT amazon_order_id"),
          financial_events.refund_total_tax_for_financials.sum('amount').round(2),
          financial_events.refund_promotional_for_financials.sum('amount').round(2),
          financial_events.refund_others_for_financials.sum('amount').round(2)
        ]
      end
    end

    @values.each_slice(1000) do |financial_data_batch|
      FinancialsDatum.import(@columns, financial_data_batch, on_duplicate_key_update: [:total_amazon_fee, :total_sale_price_profit,
                                                                                       :total_buy_box_profit, :total_income,
                                                                                       :total_orders, :total_taxes,
                                                                                       :total_promotions, :total_other_finances,
                                                                                       :user_id, :seller_sku_id,
                                                                                       :total_quantity, :refund_sale,
                                                                                       :refund_units, :refund_total_amazon_fee,
                                                                                       :refund_total_orders, :refund_total_taxes,
                                                                                       :refund_total_promotions, :refund_total_other_finances
      ])
    end
  end
end
