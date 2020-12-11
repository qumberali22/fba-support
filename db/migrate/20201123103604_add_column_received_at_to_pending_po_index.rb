class AddColumnReceivedAtToPendingPoIndex < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :received_at, :date
  end

  def down
    remove_column :pending_po_indices, :received_at
  end
end
