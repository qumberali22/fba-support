class AddUserDataToUsers < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :users_data, :text
  end

  def down
    remove_column :users, :users_data
  end
end
