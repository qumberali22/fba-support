class AddReturnOrderItemsInUser < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :return_order_items, :integer, default: 0
  end

  def down
    remove_column :users, :return_order_items
  end
end
