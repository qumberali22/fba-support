class AddColumnToOutboundShipments < ActiveRecord::Migration[5.0]
  def up
    add_column :outbound_shipments, :loose_box, :boolean, index: true, default: false
  end

  def down
    remove_column :outbound_shipments, :loose_box
  end
end
