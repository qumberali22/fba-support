class AddSoldAsSetChargesToInboundShipment < ActiveRecord::Migration[5.0]
  def change
    add_column :inbound_shipments, :sold_as_set_charges, :float, default: 0.0
    add_column :inbound_shipments, :new_box_count, :integer, default: 0
  end
end
