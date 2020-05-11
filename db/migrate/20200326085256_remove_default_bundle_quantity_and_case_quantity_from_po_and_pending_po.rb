class RemoveDefaultBundleQuantityAndCaseQuantityFromPoAndPendingPo < ActiveRecord::Migration[5.0]
  def change
    change_column_default(:pos, :bundle_quantity, from: 1, to: nil)
    change_column_default(:pos, :case_quantity, from: 1, to: nil)
    change_column_default(:pending_pos, :bundle_quantity, from: 1, to: nil)
    change_column_default(:pending_pos, :case_quantity, from: 1, to: nil)
  end
end
