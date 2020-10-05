class AddIsCreditAddedToPendingPoIndices < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :is_credit_added, :boolean
  end

  def down
    remove_column :pending_po_indices, :is_credit_added
  end
end
