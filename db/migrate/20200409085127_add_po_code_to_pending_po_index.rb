class AddPoCodeToPendingPoIndex < ActiveRecord::Migration[5.0]
  def change
    add_column :pending_po_indices, :po_code, :string
  end
end
