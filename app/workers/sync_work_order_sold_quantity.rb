class SyncWorkOrderSoldQuantity
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: true, backtrace: true, queue: :default

  def perform()
    SellerSku.joins(:work_orders, :mws_order_items).distinct.each_with_index do |sku, index|
      puts "----------------------#{index}---------------------------#{sku.id}"
      work_orders = sku.work_orders.joins(inbound_shipment_item: :inbound_shipment).where(inbound_shipments: {shipment_status: "CLOSED"}).where("in_shipment_quantity != sold_quantity").where(workable_type: "PendingPo").order("created_at asc").distinct
      next if work_orders.blank?

      first_received_date = work_orders.first.created_at
      mws_order_items = sku.mws_order_items.joins(:mws_order).where(sold_quantity_synced: false).where(FiltersService.purchase_date_query_string(first_received_date, Time.now)).where(mws_orders: { sales_channel: "Amazon.com", order_status: "Shipped" })
      next if mws_order_items.sum(&:quantity).zero?

      work_orders.each do |work_order|
        puts "Work Order Exits"

        required_sold_quantity = 0
        remaining_sold_quantity = work_order.in_shipment_quantity.to_i - work_order.sold_quantity.to_i
        puts "remaining_sold_quantity: #{remaining_sold_quantity}"
        mws_order_items.where(sold_quantity_synced: false).each do |mws_order_item|
          break if remaining_sold_quantity.zero?

          quantity_in_mws_order_item = mws_order_item.quantity.to_i - mws_order_item.done_synced_quantity
          puts "quantity_in_mws_order_item: #{quantity_in_mws_order_item}"
          if quantity_in_mws_order_item <= remaining_sold_quantity
            required_sold_quantity += quantity_in_mws_order_item
            remaining_sold_quantity -= quantity_in_mws_order_item
            puts "remaining_sold_quantity #{remaining_sold_quantity}"
            mws_order_item.update(sold_quantity_synced: true)
          else
            required_sold_quantity += remaining_sold_quantity
            mws_order_item.update(done_synced_quantity: mws_order_item.done_synced_quantity + remaining_sold_quantity)
            remaining_sold_quantity = 0
          end
        end

        work_order.update(sold_quantity: work_order.sold_quantity + required_sold_quantity)
        puts "Quantity Update Successfully"
      end
    end
  end
end