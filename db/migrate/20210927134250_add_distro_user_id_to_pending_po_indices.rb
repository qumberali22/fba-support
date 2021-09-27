class AddDistroUserIdToPendingPoIndices < ActiveRecord::Migration[5.0]
  def change
    add_column :pending_po_indices, :distro_user_id, :integer
  end
end
