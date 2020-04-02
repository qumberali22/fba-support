class AddColumnsToWorkOrders < ActiveRecord::Migration[5.0]
  def up
    add_reference :outbound_shipments, :inbound_shipment_item
    add_column :outbound_shipments, :in_shipment_quantity, :integer, default: 0
  end

  def down
    remove_reference :outbound_shipments, :inbound_shipment_item
    remove_column :outbound_shipments, :in_shipment_quantity
  end
end
