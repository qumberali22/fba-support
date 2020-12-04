class AddChargedAmountToPendingPoIndices < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :charged_amount, :float
  end

  def down
    remove_column :pending_po_indices, :charged_amount
  end
end
