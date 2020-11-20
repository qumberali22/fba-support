class AddIsSkipSurchargToPendingPoIndices < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :is_skip_surcharge, :boolean, default: false
  end

  def down
    remove_column :pending_po_indices, :is_skip_surcharge
  end
end
