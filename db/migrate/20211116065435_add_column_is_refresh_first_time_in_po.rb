class AddColumnIsRefreshFirstTimeInPo < ActiveRecord::Migration[5.0]
  def up
    add_column :pos, :is_refresh_first_time, :boolean, default: false
  end

  def down
    remove_column :pos, :is_refresh_first_time
  end
end
