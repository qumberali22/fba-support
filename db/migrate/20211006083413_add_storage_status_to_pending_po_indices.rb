class AddStorageStatusToPendingPoIndices < ActiveRecord::Migration[5.0]
  def change
    add_column :pending_po_indices, :storage_status, :string
  end
end
