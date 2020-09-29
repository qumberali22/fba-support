class AddChargedToPendingPoIndices < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :charged, :boolean
    add_column :pending_po_indices, :charged_at, :datetime
    add_column :pending_po_indices, :distro_stripe_charge_id, :string
  end

  def down
    remove_column :pending_po_indices, :charged
    remove_column :pending_po_indices, :charged_at
    remove_column :pending_po_indices, :distro_stripe_charge_id
  end
end
