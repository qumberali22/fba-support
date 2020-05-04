class AddColumnInvoiceNumberToPendingPoAndRemoveFromPendinPoIndex < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_pos, :invoice_number, :string
    remove_column :pending_po_indices, :invoice_number, :string

    add_index :pending_pos, :invoice_number
  end

  def down
    remove_column :pending_pos, :invoice_number, :string
    add_column  :pending_po_indices, :invoice_number, :string

    add_index :pending_po_indices, :invoice_number
  end
end
