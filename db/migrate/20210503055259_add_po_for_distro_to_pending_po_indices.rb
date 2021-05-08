class AddPoForDistroToPendingPoIndices < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :po_for_distro, :boolean, default: false
  end

  def down
    remove_column :pending_po_indices, :po_for_distro
  end
end
