class AddPendingQuantityInMwsOrderItem < ActiveRecord::Migration[5.0]
  def up
    add_column :inbound_shipment_items, :sold_quantity_added_to_work_orders, :integer, defualt: 0
  end

  def down
    remove_column :nbound_shipment_items, :sold_quantity_added_to_work_orders
  end
end
