class AddFulfilledToRemovalOrders < ActiveRecord::Migration[5.0]
  def up
    add_column :fba_fulfillment_removal_order_details, :fulfilled_status, :string
    add_column :fba_fulfillment_removal_order_details, :fulfilled_message, :text
  end

  def down
    remove_column :fba_fulfillment_removal_order_details, :fulfilled_status
    remove_column :fba_fulfillment_removal_order_details, :fulfilled_message
  end
end
