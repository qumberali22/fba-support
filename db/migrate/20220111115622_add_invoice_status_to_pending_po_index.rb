class AddInvoiceStatusToPendingPoIndex < ActiveRecord::Migration[5.0]
  def change
    add_column :pending_po_indices, :invoice_status, :integer, :default => 0
  end
end
