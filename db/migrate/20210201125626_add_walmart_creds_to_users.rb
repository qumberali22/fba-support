class AddWalmartCredsToUsers < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :walmart_consumer_key, :string, unique: true
    add_column :users, :walmart_secret_key, :string, unique: true
  end
end
