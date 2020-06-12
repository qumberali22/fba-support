class AddColumnReimbursedToPendingPo < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_pos, :reimbursed, :integer
  end

  def down
    remove_column :pending_pos, :reimbursed, :integer
  end
end
