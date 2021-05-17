class AddProfitPercentageColumnInUser < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :profit_percentage, :integer, default: 30
  end

  def down
    remove_column :users, :profit_percentage
  end
end
