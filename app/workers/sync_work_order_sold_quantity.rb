class SyncWorkOrderSoldQuantity
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: true, backtrace: true, queue: :default

  def perform()
    SellerSku.joins(:work_orders).distinct.order(:id).each_with_index do |sku, index|
      next if sku.financial_events.blank?

      work_orders = sku.work_orders.joins(inbound_shipment_item: :inbound_shipment).where(inbound_shipments: {shipment_status: ["CLOSED", "RECEIVING"]}).where(workable_type: "PendingPo").order("created_at asc").distinct
      next if work_orders.blank?

      first_received_date = work_orders.first.created_at

      financial_events = sku.financial_events.where(transaction_type: "ShipmentEventList").principal.where(FiltersService.purchase_date_query_string_for_events(first_received_date, Time.now))
      refunded_quantity_in_financial_events = sku.financial_events.where(transaction_type: "RefundEventList", amount_type: "Principal").where(FiltersService.purchase_date_query_string_for_events(first_received_date, Time.now)).sum(&:quantity)
      synced_quantity_in_financial_events = financial_events.sum(&:synced_quantity)
      total_sync_quantity_in_inbound_shipment_items_of_skus = work_orders.group(:inbound_shipment_item_id).sum{| work_order | work_order.inbound_shipment_item.sold_quantity_added_to_work_orders.to_i }

      if (synced_quantity_in_financial_events - refunded_quantity_in_financial_events) < 0
        total_sync_quantity_in_inbound_shipment_items_of_skus = (synced_quantity_in_financial_events - refunded_quantity_in_financial_events)
      end

      if total_sync_quantity_in_inbound_shipment_items_of_skus <=  synced_quantity_in_financial_events - refunded_quantity_in_financial_events
        work_orders = work_orders.where(inbound_shipment_items: {synced_status: false})
        financial_events = financial_events.where(is_quantity_synced: false)
        next if financial_events.sum(&:quantity).zero?

        work_orders_by_inbound_shipment_item = work_orders.group_by(&:inbound_shipment_item_id)
        work_orders_by_inbound_shipment_item.keys.each do |key|

          inbound_shipment_item = InboundShipmentItem.find(key)
          required_received_quantity = 0
          quantity_for_used =  inbound_shipment_item.inbound_shipment.shipment_status == "RECEIVING" ? inbound_shipment_item.quantity_shipped.to_i : inbound_shipment_item.quantity_received.to_i
          remaining_received_quantity = quantity_for_used - inbound_shipment_item.done_synced_quantity.to_i

          if remaining_received_quantity.zero? && inbound_shipment_item.inbound_shipment.shipment_status == "CLOSED"
            inbound_shipment_item.update(synced_status: true)
            break

          elsif remaining_received_quantity > 0
            financial_events.where(is_quantity_synced: false).each do |financial_event|
              quantity_in_financial_event = financial_event.quantity.to_i - financial_event.synced_quantity
              break if remaining_received_quantity.zero?

              if quantity_in_financial_event <= remaining_received_quantity
                required_received_quantity += quantity_in_financial_event
                remaining_received_quantity -= quantity_in_financial_event
                financial_event.update(is_quantity_synced: true, synced_quantity: financial_event.synced_quantity + quantity_in_financial_event)
              else
                required_received_quantity += remaining_received_quantity
                financial_event.update(synced_quantity: financial_event.synced_quantity + remaining_received_quantity)
                remaining_received_quantity = 0
              end
            end
            inbound_shipment_item.update(done_synced_quantity: inbound_shipment_item.done_synced_quantity + required_received_quantity)
            quantity_ready_to_sold = inbound_shipment_item.done_synced_quantity.to_i - inbound_shipment_item.sold_quantity_added_to_work_orders.to_i

            next if quantity_ready_to_sold < 0

            work_orders = work_orders_by_inbound_shipment_item[key]
            work_orders.each_with_index do |work_order, index|

              break if quantity_ready_to_sold.zero?

              required_sold_quantity = 0
              remaining_sold_quantity = work_order.in_shipment_quantity.to_i - work_order.sold_quantity.to_i

              if remaining_sold_quantity <= quantity_ready_to_sold && work_orders.count - 1 != index
                quantity_ready_to_sold -= remaining_sold_quantity
                required_sold_quantity = remaining_sold_quantity
              else
                required_sold_quantity = quantity_ready_to_sold
                quantity_ready_to_sold = 0
              end
              inbound_shipment_item.update(sold_quantity_added_to_work_orders: inbound_shipment_item.sold_quantity_added_to_work_orders.to_i + required_sold_quantity)
              work_order.update(sold_quantity: work_order.sold_quantity + required_sold_quantity)
            end

          elsif remaining_received_quantity < 0
            quantity_required_to_adjust_for_financial_events = inbound_shipment_item.done_synced_quantity.to_i - inbound_shipment_item.quantity_received.to_i
            quantity_required_to_adjust_for_work_orders = quantity_required_to_adjust_for_financial_events

            break if quantity_required_to_adjust_for_financial_events.zero?

            financial_events = sku.financial_events.where.not(synced_quantity: 0)
            financial_events.each do |financial_event|
              break if quantity_required_to_adjust_for_financial_events.zero?

              if financial_event.quantity <= quantity_required_to_adjust_for_financial_events
                quantity_required_to_adjust_for_financial_events -= financial_event.quantity
                financial_event.update(is_quantity_synced: false, synced_quantity: 0)
              else
                financial_event.update(is_quantity_synced: false, synced_quantity: financial_event.quantity - quantity_required_to_adjust_for_financial_events)
                quantity_required_to_adjust_for_financial_events = 0
              end
            end

            inbound_shipment_item.outbound_shipments.each do |work_order|
              break if quantity_required_to_adjust_for_work_orders.zero?

              if work_order.sold_quantity <= quantity_required_to_adjust_for_work_orders
                quantity_required_to_adjust_for_work_orders -= work_order.sold_quantity
                work_order.update(sold_quantity: 0)
              else
                work_order.update(sold_quantity: work_order.sold_quantity - quantity_required_to_adjust_for_work_orders)
                quantity_required_to_adjust_for_work_orders = 0
              end
            end

          end
        end

      else
        quantity_required_to_adjust_for_inbound_shipment_items = total_sync_quantity_in_inbound_shipment_items_of_skus - (synced_quantity_in_financial_events - refunded_quantity_in_financial_events)
        quantity_required_to_adjust_for_work_orders = quantity_required_to_adjust_for_inbound_shipment_items

        if quantity_required_to_adjust_for_inbound_shipment_items > 0
          work_orders_by_inbound_shipment_item = work_orders.group_by(&:inbound_shipment_item_id)
          work_orders_by_inbound_shipment_item.keys.each do |key|
            inbound_shipment_item = InboundShipmentItem.find(key)
            break if quantity_required_to_adjust_for_inbound_shipment_items.zero?

            if inbound_shipment_item.sold_quantity_added_to_work_orders.to_i > quantity_required_to_adjust_for_inbound_shipment_items
              inbound_shipment_item.update(synced_status: false, sold_quantity_added_to_work_orders: inbound_shipment_item.sold_quantity_added_to_work_orders.to_i - quantity_required_to_adjust_for_inbound_shipment_items)
              quantity_required_to_adjust_for_inbound_shipment_items = 0
            elsif inbound_shipment_item.sold_quantity_added_to_work_orders.to_i <= quantity_required_to_adjust_for_inbound_shipment_items
              quantity_required_to_adjust_for_inbound_shipment_items -= inbound_shipment_item.sold_quantity_added_to_work_orders.to_i
              inbound_shipment_item.update(synced_status: false, sold_quantity_added_to_work_orders: 0)
            end
          end

          work_orders.order("created_at desc").each do |work_order|
            break if quantity_required_to_adjust_for_work_orders.zero?

            if work_order.sold_quantity <= quantity_required_to_adjust_for_work_orders
              quantity_required_to_adjust_for_work_orders -= work_order.sold_quantity
              work_order.update(sold_quantity: 0)
            else
              work_order.update(sold_quantity: work_order.sold_quantity - quantity_required_to_adjust_for_work_orders)
              quantity_required_to_adjust_for_work_orders = 0
            end
          end
        end
      end
    end
  end
end
