class AddColumnsToPendingPoIndices < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :credit_issued, :float
    add_column :pending_po_indices, :credit_issued_at, :datetime
  end

  def down
    remove_column :pending_po_indices, :credit_issued
    remove_column :pending_po_indices, :credit_issued_at
  end
end
