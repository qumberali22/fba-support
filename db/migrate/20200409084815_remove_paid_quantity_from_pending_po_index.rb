class RemovePaidQuantityFromPendingPoIndex < ActiveRecord::Migration[5.0]
  def change
    remove_column :pending_po_indices, :paid_quantity, :integer
  end
end
