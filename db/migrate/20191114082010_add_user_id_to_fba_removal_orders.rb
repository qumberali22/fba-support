class AddUserIdToFbaRemovalOrders < ActiveRecord::Migration[5.0]
  def change
    add_reference :fba_fulfillment_removal_order_details, :user, index: true
  end
end
