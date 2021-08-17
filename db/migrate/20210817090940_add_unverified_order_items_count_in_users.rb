class AddUnverifiedOrderItemsCountInUsers < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :unverified_order_items_count, :integer, default: 0
  end

  def down
    remove_column :users, :unverified_order_items_count
  end
end
