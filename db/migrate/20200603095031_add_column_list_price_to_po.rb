class AddColumnListPriceToPo < ActiveRecord::Migration[5.0]
  def up
    add_column :pos, :list_price, :float, default: 0.0
  end

  def down
    remove_column :pos, :list_price, :float, default: 0.0
  end
end
