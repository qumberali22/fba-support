class AddAreCasesRequiredToPpoi < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :case_packed, :boolean
  end

  def down
    remove_column :pending_po_indices, :case_packed
  end
end
