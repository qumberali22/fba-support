class SetDefaultValueOfBundleQuantityInPoAndPendingPo < ActiveRecord::Migration[5.0]
  def change
    change_column_default(:pos, :bundle_quantity, from: nil, to: 1)
    change_column_default(:pending_pos, :bundle_quantity, from: nil, to: 1)
  end
end
