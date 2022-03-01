class AddQbSourceTypeInPendingPoIndex < ActiveRecord::Migration[5.0]
  def change
    add_column :pending_po_indices, :qb_source_type, :string
  end
end
