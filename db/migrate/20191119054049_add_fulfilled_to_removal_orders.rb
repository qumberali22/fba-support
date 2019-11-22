class AddFulfilledToRemovalOrders < ActiveRecord::Migration[5.0]
  def up
    add_column :fba_fulfillment_removal_order_details, :fulfilled, :boolean, default: false
    add_column :fba_fulfillment_removal_order_details, :relist_status, :string
    add_column :fba_fulfillment_removal_order_details, :relist_message, :text
  end

  def down
    remove_column :fba_fulfillment_removal_order_details, :fulfilled
    remove_column :fba_fulfillment_removal_order_details, :relist_status
    remove_column :fba_fulfillment_removal_order_details, :relist_message
  end
end
