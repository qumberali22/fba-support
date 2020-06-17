class RemoveColumnReimbursedFromPendingPo < ActiveRecord::Migration[5.0]
  def up
    remove_column :pending_pos, :reimbursed, :integer
  end

  def down
    add_column :pending_pos, :reimbursed, :integer
  end
end
