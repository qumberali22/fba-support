class AddColumnsInUser < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :due_today_items, :integer, default: 0
    add_column :users, :fullfilled_order_items, :integer, default: 0
    add_column :users, :issues_order_items, :integer, default: 0
  end

  def down
    remove_column :users, :due_today_items
    remove_column :users, :fullfilled_order_items
    remove_column :users, :issues_order_items
  end
end
