class AddColumnInvoiceNumberInPendingPoIndex < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :invoice_number, :string
  end

  def down
    remove_column :pending_po_indices, :invoice_number
  end
end
