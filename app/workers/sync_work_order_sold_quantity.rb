class SyncWorkOrderSoldQuantity
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: true, backtrace: true, queue: :default

  def perform()
    SellerSku.joins(:work_orders, :mws_order_items).distinct.each_with_index do |sku, index|
      work_orders = sku.work_orders.joins(inbound_shipment_item: :inbound_shipment).where(inbound_shipment_items: {synced_status: false}).where(inbound_shipments: {shipment_status: "CLOSED"}).where("in_shipment_quantity != sold_quantity").where(workable_type: "PendingPo").order("created_at asc").distinct
      next if work_orders.blank?

      first_received_date = work_orders.first.created_at
      mws_order_items = sku.mws_order_items.joins(:mws_order).where(sold_quantity_synced: false).where(FiltersService.purchase_date_query_string(first_received_date, Time.now)).where(mws_orders: { sales_channel: "Amazon.com"}, item_status: "Shipped")
      next if mws_order_items.sum(&:quantity).zero?

      work_orders_by_inbound_shipment_item = work_orders.group_by(&:inbound_shipment_item_id)
      work_orders_by_inbound_shipment_item.keys.each do |key|
        inbound_shipment_item = InboundShipmentItem.find(key)
        required_received_quantity = 0
        remaining_received_quantity = inbound_shipment_item.quantity_received.to_i - inbound_shipment_item.done_synced_quantity.to_i

        if remaining_received_quantity > 0
          mws_order_items.where(sold_quantity_synced: false).each do |mws_order_item|
            if remaining_received_quantity.zero?
              inbound_shipment_item.update(synced_status: true)
              break
            end

            quantity_in_mws_order_item = mws_order_item.quantity.to_i - mws_order_item.done_synced_quantity
            if quantity_in_mws_order_item <= remaining_received_quantity
              required_received_quantity += quantity_in_mws_order_item
              remaining_received_quantity -= quantity_in_mws_order_item
              mws_order_item.update(sold_quantity_synced: true, done_synced_quantity: mws_order_item.done_synced_quantity + quantity_in_mws_order_item)
            else
              required_received_quantity += remaining_received_quantity
              mws_order_item.update(done_synced_quantity: mws_order_item.done_synced_quantity + remaining_received_quantity)
              remaining_received_quantity = 0
            end
          end
          inbound_shipment_item.update(done_synced_quantity: inbound_shipment_item.done_synced_quantity + required_received_quantity)
        end

        quantity_ready_to_sold = inbound_shipment_item.done_synced_quantity.to_i - inbound_shipment_item.sold_quantity_added_to_work_orders.to_i

        work_orders = work_orders_by_inbound_shipment_item[key]
        work_orders.each do |work_order|

          break if quantity_ready_to_sold.zero?

          required_sold_quantity = 0
          remaining_sold_quantity = work_order.in_shipment_quantity.to_i - work_order.sold_quantity.to_i
          if remaining_sold_quantity <= quantity_ready_to_sold
            quantity_ready_to_sold -= remaining_sold_quantity
            required_sold_quantity = remaining_sold_quantity
          else
            required_sold_quantity = quantity_ready_to_sold
            quantity_ready_to_sold = 0
          end
          inbound_shipment_item.update(sold_quantity_added_to_work_orders: inbound_shipment_item.sold_quantity_added_to_work_orders.to_i + required_sold_quantity)
          work_order.update(sold_quantity: work_order.sold_quantity + required_sold_quantity)
        end
      end
    end
  end
end
