class AddColumnsToInboundShipments < ActiveRecord::Migration[5.0]
  def up
    add_column :inbound_shipments, :tranport_content_tmp, :text
  end

  def down
    remove_column :inbound_shipments, :tranport_content_tmp
  end
end
