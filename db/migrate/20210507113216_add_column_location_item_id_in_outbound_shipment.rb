class AddColumnLocationItemIdInOutboundShipment < ActiveRecord::Migration[5.0]
  def up
    add_column :outbound_shipments, :location_item_id, :integer
  end

  def down
    remove_column :outbound_shipments, :location_item_id
  end
end
