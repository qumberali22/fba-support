class AddColumnHoldForPicturesToPendingPo < ActiveRecord::Migration[5.0]
  def change
    add_column :pending_pos, :hold_for_pictures, :boolean, default: false
  end
end
