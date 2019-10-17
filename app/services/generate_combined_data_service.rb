class GenerateCombinedDataService
  def initialize(start_date = (Date.today - 1.year), end_date = (Date.today))
    end_date = start_date + 1.month if end_date.nil?
    @columns = [:asin, :sku, :purchase_date, :total_amazon_fee,
                :total_sale_price_profit, :total_buy_box_profit,
                :total_income, :total_orders, :total_taxes,
                :total_promotions, :total_other_finances]
    @values = []
    @orders = MwsOrder.where(reconcile_status: ["pending", "in_progress"]).where(purchase_date: start_date..end_date).joins(:mws_order_items).order(purchase_date: :asc).uniq
    puts @orders.to_sql
    puts start_date, " >> START"
    puts end_date, " >> END"
    puts "Total Orders #{@orders.count}"
  end

  def generate_data
    @orders.update_all(reconcile_status: "in_progress")
    puts "Start time #{Time.now}"
    batches_count = (@orders.count < 10) ? 1 : (@orders.count / 10)
    total_orders = @orders.count
    @count = 0
    Parallel.map(@orders.each_slice(batches_count), in_threads: 10) { |list|
      list.each do |order|
        @count = @count + 1
        puts "-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-"
        puts "-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-"
        puts "TOTAL ORDERS WERE #{total_orders}"
        puts "ITEMS WHICH ARE PROCESSED #{total_orders - @count}"
        puts "ITEMS WHICH REMAININF #{@count}"
        puts "-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-"
        puts "-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-"
        reconcile_status = (order.order_status == "Shipped") ? "done" : "pending"
        order.update(reconcile_status: reconcile_status)
        order.mws_order_items.each do |item|
          puts item.to_json
          seller_sku = item.seller_sku
          puts seller_sku, "-=-=-=-=-=-= I AM SKUUUUU"
          next if item.seller_sku.nil?
          items_on_date = item.seller_sku.mws_order_items.joins(:mws_order).where(
            mws_order_items: {
              mws_orders: {
                purchase_date: item.mws_order.purchase_date
              }
            }
          )
          financial_events = FinancialEvent.where(amazon_order_id: item.mws_order.amazon_order_id,
                                                  seller_sku_id: seller_sku.id)
          puts "EVENTS COUNT FOR ME ISSSSS #{financial_events.count}"
          @values << [
            item.seller_sku.vendorasin.asin,
            seller_sku.sku,
            item.mws_order.purchase_date,
            financial_events.total_amount_for_financials.sum('amount').round(2),
            seller_sku.total_amount_for('sale_price_profit', items_on_date.count),
            seller_sku.total_amount_for('buy_box_profit', items_on_date.count),
            items_on_date.sum(:item_price).to_f.round(2),
            items_on_date.sum(:quantity),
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
    }
    puts "END time #{Time.now}"
  end
end
