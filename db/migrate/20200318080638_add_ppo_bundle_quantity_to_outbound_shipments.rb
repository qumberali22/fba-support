class AddPpoBundleQuantityToOutboundShipments < ActiveRecord::Migration[5.0]
  def up
    add_column :outbound_shipments, :ppo_bundle_quantity, :integer, default: 1
  end

  def down
    remove_column :outbound_shipments, :ppo_bundle_quantity
  end
end
