class GenerateCombinedDataService
  def initialize
    @columns = [:asin, :sku, :purchase_date, :total_amazon_fee,
               :total_sale_price_profit, :total_buy_box_profit,
               :total_income, :total_orders, :total_principal_fee,
               :total_comission_fee, :total_tax_fee, :total_shipping_charge_fee,
               :total_shipping_charge_back_fee, :total_variable_closing_fee,
               :total_refund_commission, :total_shipping_tax, :total_amount,
               :total_gift_wrap, :total_gift_wrap_tax,
               :total_gift_wrap_charge_back]
    @values = []
    @orders = MwsOrder.where(reconcile_status: ["pending", "in_progress"])
                      .joins(:mws_order_items)
                      .order(purchase_date: :asc)
                      .where(purchase_date: (Date.today - 1.year)..(Date.today))
  end

  def generate_data
    @orders.update_all(reconcile_status: "in_progress")
    @orders.each do |order|
      reconcile_status = (order.order_status == "Shipped") ? "done" : "pending"
      order.update(reconcile_status: reconcile_status)
      order.mws_order_items.each do |item|
        seller_sku = item.seller_sku
        items_on_date = item.seller_sku.mws_order_items.joins(:mws_order).where(
          mws_order_items: {
            mws_orders: {
              purchase_date: item.mws_order.purchase_date
            }
          }
        )
        financial_events = FinancialEvent.where(amazon_order_id: item.mws_order.amazon_order_id)
        @values << [item.seller_sku.vendorasin.asin,
                    seller_sku.sku,
                    item.mws_order.purchase_date,
                    seller_sku.total_amount_for('total_fba_fee', items_on_date.count),
                    seller_sku.total_amount_for('sale_price_profit',items_on_date.count),
                    seller_sku.total_amount_for('buy_box_profit', items_on_date.count),
                    items_on_date.sum(:item_price).to_f.round(2),
                    items_on_date.sum(:quantity),
                    financial_events.principal.sum(:amount).round(2),
                    financial_events.comission.sum(:amount).round(2),
                    financial_events.tax.sum(:amount).round(2),
                    financial_events.shipping_charge.sum(:amount).round(2),
                    financial_events.shipping_charge_back.sum(:amount).round(2),
                    financial_events.variable_closing_fee.sum(:amount).round(2),
                    financial_events.refund_commission.sum(:amount).round(2),
                    financial_events.shipping_tax.sum(:amount).round(2),
                    financial_events.total_amount.sum(:amount).round(2),
                    financial_events.gift_wrap.sum(:amount).round(2),
                    financial_events.gift_wrap_tax.sum(:amount).round(2),
                    financial_events.gift_wrap_charge_back.sum(:amount).round(2),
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
                                :total_principal_fee,
                                :total_comission_fee,
                                :total_tax_fee,
                                :total_shipping_charge_fee,
                                :total_shipping_charge_back_fee,
                                :total_variable_closing_fee,
                                :total_refund_commission,
                                :total_shipping_tax,
                                :total_amount,
                                :total_gift_wrap,
                                :total_gift_wrap_tax,
                                :total_gift_wrap_charge_back
                                ])
  end
end
