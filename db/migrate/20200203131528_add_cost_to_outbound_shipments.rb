class AddCostToOutboundShipments < ActiveRecord::Migration[5.0]
  def up
    add_column :outbound_shipments, :cost, :float
  end

  def down
    remove_column :outbound_shipments, :cost
  end
end
