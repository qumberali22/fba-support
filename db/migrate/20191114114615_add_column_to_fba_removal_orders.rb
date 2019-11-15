class AddColumnToFbaRemovalOrders < ActiveRecord::Migration[5.0]
  def up
    add_column :fba_fulfillment_removal_order_details, :inventory_action, :string
  end

  def down
    remove_column :fba_fulfillment_removal_order_details, :inventory_action
  end
end
