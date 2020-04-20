class AddPpoIndexRefToShipments < ActiveRecord::Migration[5.0]
  def up
    add_column :inbound_shipments, :pending_po_index_id, :integer
    add_column :inbound_shipplan_items, :pending_po_id, :integer
  end

  def down
    remove_column :inbound_shipments, :pending_po_index_id
    remove_column :inbound_shipplan_items, :pending_po_id
  end
end
