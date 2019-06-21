class AddSoldAsSetCountToInboundShipment < ActiveRecord::Migration[5.0]
  def change
    remove_column :inbound_shipments, :sold_as_set_charges, :float
    add_column :inbound_shipments, :sold_as_set_count, :integer, default: 0
  end
end
