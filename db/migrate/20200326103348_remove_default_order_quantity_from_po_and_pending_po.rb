class RemoveDefaultOrderQuantityFromPoAndPendingPo < ActiveRecord::Migration[5.0]
  def change
    change_column_default(:pos, :order_quantity, from: 1, to: nil)
    change_column_default(:pending_pos, :order_quantity, from: 1, to: nil)
  end
end
