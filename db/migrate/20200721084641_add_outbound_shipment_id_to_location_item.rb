class AddOutboundShipmentIdToLocationItem < ActiveRecord::Migration[5.0]
  def up
    add_column :location_items, :outbound_shipment_id, :integer
  end

  def down
    remove_column :location_items, :outbound_shipment_id
  end
end
