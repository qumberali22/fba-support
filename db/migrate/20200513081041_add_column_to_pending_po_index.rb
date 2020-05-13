class AddColumnToPendingPoIndex < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :for_bulk_shipment, :boolean, default: false
  end

  def down
    remove_column :pending_po_indices, :for_bulk_shipment
  end
end
