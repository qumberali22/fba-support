class AddColumnsToOutboundShipment < ActiveRecord::Migration[5.0]
  def up
    add_column :outbound_shipments, :po_name, :string
    add_column :outbound_shipments, :order_id, :string
  end

  def down
    remove_column :outbound_shipments, :po_name
    remove_column :outbound_shipments, :order_id
  end
end
