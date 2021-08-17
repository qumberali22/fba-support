class AddQuantityInBoxToInboundShipmentItems < ActiveRecord::Migration[5.0]
  def up
    add_column :inbound_shipment_items, :quantity_in_box, :integer, default: 0
  end

  def down
    remove_column :inbound_shipment_items, :quantity_in_box
  end
end
