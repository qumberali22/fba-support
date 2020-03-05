class AddOnCreateBoxStatusToOutboundShipment < ActiveRecord::Migration[5.0]
  def up
    add_column :outbound_shipments, :on_create_box_status, :string
  end

  def down
    remove_column :outbound_shipments, :on_create_box_status
  end
end
