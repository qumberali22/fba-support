class SyncWorkOrderSoldQuantity
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: true, backtrace: true, queue: :default

  def perform()
    SellerSku.joins(:work_orders, :mws_order_items).distinct.each do |sku|
      work_orders = sku.work_orders.where("in_shipment_quantity != sold_quantity").where(workable_type: "PendingPo").order("created_at asc")
      next if work_orders.blank?

      first_received_date = work_orders.pluck(:created_at).first
      mws_order_items = sku.mws_order_items.joins(:mws_order).where(sold_quantity_synced: false).where(FiltersService.purchase_date_query_string(first_received_date, Time.now)).where(mws_orders: { sales_channel: "Amazon.com", order_status: "Shipped" })
      next if mws_order_items.sum(&:quantity).zero?

      work_orders.each do |work_order|

        required_sold_quantity = 0
        remaining_sold_quantity = work_order.in_shipment_quantity.to_i - work_order.sold_quantity.to_i

        mws_order_items.where(sold_quantity_synced: false).each do |mws_order_item|
          quantity_in_mws_order_item = mws_order_item.quantity.to_i - mws_order_item.done_synced_quantity

          break if remaining_sold_quantity.zero?

          if quantity_in_mws_order_item <= remaining_sold_quantity
            required_sold_quantity += quantity_in_mws_order_item
            remaining_sold_quantity -= quantity_in_mws_order_item
            mws_order_item.update(sold_quantity_synced: true)
          else
            required_sold_quantity += remaining_sold_quantity
            remaining_sold_quantity = 0
            mws_order_item.update(done_synced_quantity: mws_order_item.done_synced_quantity + remaining_sold_quantity)
          end
        end

        work_order.update(sold_quantity: work_order.sold_quantity + required_sold_quantity)
      end
    end
  end
end