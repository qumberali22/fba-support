class AddBuyBoxPriceToPendingPo < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_pos, :buy_box_price, :float
  end

  def down
    remove_column :pending_pos, :buy_box_price
  end
end
