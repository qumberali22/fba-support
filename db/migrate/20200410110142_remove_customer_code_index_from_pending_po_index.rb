class RemoveCustomerCodeIndexFromPendingPoIndex < ActiveRecord::Migration[5.0]
  def up
    remove_index :pending_po_indices, :customer_code
  end

  def down
    add_index :pending_po_indices, :customer_code
  end
end
