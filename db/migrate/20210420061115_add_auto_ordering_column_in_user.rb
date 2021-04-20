class AddAutoOrderingColumnInUser < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :auto_ordering_auth_token, :string
  end

  def down
    remove_column :users, :auto_ordering_auth_token
  end
end
