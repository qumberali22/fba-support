class AddColumnToPendingPoIndices < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :sales_confirmation_sent_at, :datetime
    add_column :pending_po_indices, :invoice_approved_at, :datetime
  end

  def down
    remove_column :pending_po_indices, :sales_confirmation_sent_at
    remove_column :pending_po_indices, :invoice_approved_at
  end
end
