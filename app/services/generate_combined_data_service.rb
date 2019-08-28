class GenerateCombinedDataService
  def initialize

  end

  def generate_data
    orders = MwsOrder.where(reconcile_status: ["pending", "in_progress"]).joins(:mws_order_items).order(purchase_date: :asc).where(purchase_date: (Date.today - 100.days)..(Date.today))
    orders.update_all(reconcile_status: "in_progress")
    orders.each do |order|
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
        combined_data = FinancialsDatum.where(
          asin: item.seller_sku.vendorasin.asin,
          sku: seller_sku.sku,
          purchase_date: item.mws_order.purchase_date
        ).first_or_create
        financial_events = FinancialEvent.where(amazon_order_id: item.mws_order.amazon_order_id)
        combined_data.update(
          total_amazon_fee: seller_sku.total_amount_for('total_fba_fee',
                                                        items_on_date.count),
          total_sale_price_profit: seller_sku.total_amount_for('sale_price_profit',
                                                          items_on_date.count),
          total_buy_box_profit: seller_sku.total_amount_for('buy_box_profit',
                                                        items_on_date.count),
          total_income: items_on_date.sum(:item_price).to_f.round(2),
          total_orders: items_on_date.sum(:quantity),
          total_principal_fee: financial_events.principal.sum(:amount).round(2),
          total_comission_fee: financial_events.comission.sum(:amount).round(2),
          total_tax_fee: financial_events.tax.sum(:amount).round(2),
          total_shipping_charge_fee: financial_events.shipping_charge.sum(:amount).round(2),
          total_shipping_charge_back_fee: financial_events.shipping_charge_back.sum(:amount).round(2),
          total_variable_closing_fee: financial_events.variable_closing_fee.sum(:amount).round(2),
          total_refund_commission: financial_events.refund_commission.sum(:amount).round(2),
          total_shipping_tax: financial_events.shipping_tax.sum(:amount).round(2),
          total_amount: financial_events.total_amount.sum(:amount).round(2),
          total_gift_wrap: financial_events.gift_wrap.sum(:amount).round(2),
          total_gift_wrap_tax: financial_events.gift_wrap_tax.sum(:amount).round(2),
          total_gift_wrap_charge_back: financial_events.gift_wrap_charge_back.sum(:amount).round(2),
        )
      end
    end
  end
end
