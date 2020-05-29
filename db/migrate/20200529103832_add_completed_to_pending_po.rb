class AddCompletedToPendingPo < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_pos, :completed, :boolean, default: false
  end

  def down
    remove_column :pending_pos, :completed
  end
end
