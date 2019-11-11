class GenerateCombinedDataService
  def initialize(user_id = nil, start_date = (Time.now - 3.months), end_date = nil) # 3 Months to one year after generation of all data
    @columns = [:asin, :sku, :purchase_date, :total_amazon_fee,
                :total_sale_price_profit, :total_buy_box_profit,
                :total_income, :total_orders, :total_taxes,
                :total_promotions, :total_other_finances]

    @date_range = []
    @order_items = MwsOrderItem.joins(:mws_order).where(mws_orders: {reconcile_status: ["pending", "in_progress"], purchase_date: (start_date..Time.now), order_status: ["Shipped", "Pending"], user_id: user_id})
    start_date = start_date.to_time
    while(start_date < Time.now)
      @date_range << {start_date: start_date.beginning_of_day, end_date: start_date.end_of_day}
      start_date += 1.day
    end
  end

  def generate_data
    @date_range.each do |range|
      @values = []
      skus_sold_between_range = @order_items.where(mws_orders: {purchase_date: (range[:start_date])..(range[:end_date])}).map(&:sku)
      seller_skus = SellerSku.where(sku: skus_sold_between_range.uniq)
      next unless seller_skus.present?
      seller_skus.each do |seller_sku|

        orders = MwsOrder.valid.where(purchase_date: (range[:start_date])..(range[:end_date])).joins(:mws_order_items).where(mws_order_items: {sku: seller_sku.sku})
        orders.update_all(reconcile_status: "in_progress")
        orders.each do |order|
          reconcile_status = (order.order_status == "Shipped") ? "done" : "pending"
          order.update(reconcile_status: reconcile_status)
          puts seller_sku.sku, order.reconcile_status, order.amazon_order_id, range
          financial_events = FinancialEvent.where(amazon_order_id: order.amazon_order_id, seller_sku_id: seller_sku.id)
          @values << [
            seller_sku.vendorasin.asin,
            seller_sku.sku,
            order.purchase_date,
            financial_events.total_amount_for_financials.sum('amount').round(2),
            seller_sku.total_amount_for('sale_price_profit', orders.count),
            seller_sku.total_amount_for('buy_box_profit', orders.count),
            order.mws_order_items.sum(:item_price).to_f.round(2),
            order.mws_order_items.sum(:quantity),
            financial_events.total_tax_for_financials.sum('amount').round(2),
            financial_events.promotional_for_financials.sum('amount').round(2),
            financial_events.others_for_financials.sum('amount').round(2)
          ]
        end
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
