class AddCustomerCodeToPendingPoIndices < ActiveRecord::Migration[5.0]
  def change
    add_column :pending_po_indices, :tracking_number, :string
    add_column :pending_po_indices, :paid_quantity, :integer, default: 0
    add_column :pending_po_indices, :invoice_number, :string
    add_column :pending_po_indices, :invoice_file, :string
    add_column :pending_po_indices, :customer_code, :string
    add_column :pending_po_indices, :order_id, :string

    add_index :pending_po_indices, :tracking_number
    add_index :pending_po_indices, :customer_code
    add_index :pending_po_indices, :invoice_number
    add_index :pending_po_indices, :order_id
  end
end
