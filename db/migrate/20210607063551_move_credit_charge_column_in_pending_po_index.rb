class MoveCreditChargeColumnInPendingPoIndex < ActiveRecord::Migration[5.0]
  def up
    remove_column :pending_pos, :credit_charge
    add_column :pending_po_indices, :credit_charge, :float, default: 0.0
  end

  def down
    add_column :pending_pos, :credit_charge, :float, default: 0.0
    remove_column :pending_po_indices, :credit_charge
  end
end
