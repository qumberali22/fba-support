class AddingNewKeyToUsersTable < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :handling_time, :integer
  end
end
