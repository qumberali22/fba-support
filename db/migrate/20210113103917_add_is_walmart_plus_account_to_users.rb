class AddIsWalmartPlusAccountToUsers < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :is_walmart_plus_account, :boolean, default: false
  end

  def down
    remove_column :users, :is_walmart_plus_account
  end
end
