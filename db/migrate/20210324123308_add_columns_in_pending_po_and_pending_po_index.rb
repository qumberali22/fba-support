class AddColumnsInPendingPoAndPendingPoIndex < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_pos, :deleted_at, :timestamp
    add_index :pending_pos, :deleted_at

    add_column :pending_po_indices, :deleted_at, :timestamp
    add_index :pending_po_indices, :deleted_at
  end

  def down
    remove_column :pending_pos, :deleted_at, :timestamp
    remove_index :pending_pos, :deleted_at

    remove_column :pending_po_indices, :deleted_at, :timestamp
    remove_index :pending_po_indices, :deleted_at
  end
end
