class ChangeColumnTypeOfReimbursedInPendingPo < ActiveRecord::Migration[5.0]
  def up
    change_column :pending_pos, :reimbursed, :float
  end

  def down
    change_column :pending_pos, :reimbursed, :integer
  end
end
