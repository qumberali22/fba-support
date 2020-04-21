class AddColumnOrderIdToPendingPoAndRemoveFromPendingPoIndex < ActiveRecord::Migration[5.0]
  def up
    remove_column :pending_po_indices, :order_id, :string
    add_column :pending_pos, :order_id, :string

    add_index :pending_pos, :order_id
  end

  def down
    add_column :pending_po_indices, :order_id, :string
    remove_column :pending_pos, :order_id, :string
  end
end
