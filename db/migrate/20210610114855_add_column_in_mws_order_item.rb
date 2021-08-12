class AddColumnInMwsOrderItem < ActiveRecord::Migration[5.0]
  def up
    add_column :mws_order_items, :sold_quantity_synced, :boolean, default: false
    add_column :mws_order_items, :done_synced_quantity, :integer, default: 0
  end

  def down
    remove_column :mws_order_items, :sold_quantity_synced
    remove_column :mws_order_items, :done_synced_quantity
  end
end
