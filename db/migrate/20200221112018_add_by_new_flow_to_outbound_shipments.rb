class AddByNewFlowToOutboundShipments < ActiveRecord::Migration[5.0]
  def up
    add_column :outbound_shipments, :by_new_flow, :boolean, default: false
  end

  def down
    remove_column :outbound_shipments, :by_new_flow
  end
end
