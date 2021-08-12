class RemoveCreditChargeColunmFromPendingPo < ActiveRecord::Migration[5.0]
  def up
    remove_column :pending_pos, :credit_charge
  end

  def down
    add_column :pending_pos, :credit_charge, :float, default: 0.0
  end
end
