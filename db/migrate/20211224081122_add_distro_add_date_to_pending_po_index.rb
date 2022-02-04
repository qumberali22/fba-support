class AddDistroAddDateToPendingPoIndex < ActiveRecord::Migration[5.0]
  def change
    add_column :pending_po_indices, :added_at_for_distro, :datetime
  end
end
