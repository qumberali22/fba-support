class AddFulfilledToRemovalOrders < ActiveRecord::Migration[5.0]
  def up
    add_column :fba_fulfillment_removal_order_details, :fulfilled, :boolean, default: false
  end

  def down
    add_column :fba_fulfillment_removal_order_details, :fulfilled
  end
end
