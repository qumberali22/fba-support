class AddKeyInformedCredentialsInUser < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :informed_api_key, :string
  end

  def down
    remove_column :users, :informed_api_key
  end
end
