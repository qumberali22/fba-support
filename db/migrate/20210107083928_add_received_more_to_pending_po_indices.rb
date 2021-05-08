class AddReceivedMoreToPendingPoIndices < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :received_after_approval, :boolean, default: true
  end

  def down
    remove_column :pending_po_indices, :received_after_approval
  end
end
