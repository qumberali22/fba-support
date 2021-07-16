class AddColumnInInboundShipmentItem < ActiveRecord::Migration[5.0]
  def up
    add_column :inbound_shipment_items, :synced_status, :boolean, default: false
    add_column :inbound_shipment_items, :done_synced_quantity, :integer, default: 0
  end

  def down
    remove_column :inbound_shipment_items, :synced_status
    remove_column :inbound_shipment_items, :done_synced_quantity
  end
end
