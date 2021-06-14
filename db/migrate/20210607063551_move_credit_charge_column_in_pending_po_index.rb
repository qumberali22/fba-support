class MoveCreditChargeColumnInPendingPoIndex < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :credit_charge, :float, default: 0.0
  end

  def down
    remove_column :pending_po_indices, :credit_charge
  end
end
