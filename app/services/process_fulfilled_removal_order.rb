class ProcessFulfilledRemovalOrder

  def start
    User.joins(:qb_subscriptions).where(mws_key_valid: true).each do |user|
      removal_orders = user.fba_fulfillment_removal_order_details.where(order_status: 'Completed', inventory_action: FbaFulfillmentRemovalOrderDetail::INVENTORY_ACTIONS, fulfilled: false)

      removal_orders.each do |removal_order|
        next if removal_order.fba_removal_shipments(user).count < 1
        next if removal_order.fba_removal_shipments(user).where("received_quantity < 1 OR received_quantity IS NULL").present?
        user.fulfilled_removal_orders.where(sku: removal_order.sku, order_id: removal_order.order_id).first_or_create
        removal_order.update(fulfilled: true)
      end
    end
  end

end
