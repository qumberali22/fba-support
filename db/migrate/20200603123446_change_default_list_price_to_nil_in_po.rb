class ChangeDefaultListPriceToNilInPo < ActiveRecord::Migration[5.0]
  def up
    change_column_default(:pos, :list_price, from: 0.0, to: nil)
  end

  def down
    change_column_default(:pos, :list_price, from: nil, to: 0.0)
  end
end
