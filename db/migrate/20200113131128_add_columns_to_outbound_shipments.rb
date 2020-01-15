class AddColumnsToOutboundShipments < ActiveRecord::Migration[5.0]
  def up
    add_column :outbound_shipments, :workable_type, :string
    add_column :outbound_shipments, :workable_id, :integer
    add_column :outbound_shipments, :working_quantity, :integer, default: 0
    add_column :outbound_shipments, :working_status, :string
    add_index  :outbound_shipments, [:workable_type, :workable_id]
  end

  def down
    remove_column :outbound_shipments, :workable_type
    remove_column :outbound_shipments, :workable_id
    remove_column :outbound_shipments, :working_quantity
    remove_column :outbound_shipments, :working_status
    remove_index :outbound_shipments, [:workable_type, :workable_id]
  end
end
