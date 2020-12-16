class AddShippedAtToInboundShipments < ActiveRecord::Migration[5.0]
  def change
    add_column :inbound_shipments, :shipped_at, :datetime
    add_index  :inbound_shipments, :shipped_at
  end
end
