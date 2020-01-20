class AddWorkOrderToInboundShipmentItems < ActiveRecord::Migration[5.0]
  def up
    add_reference :inbound_shipment_items, :outbound_shipment
  end

  def down
    remove_reference :inbound_shipment_items, :outbound_shipment
  end
end
