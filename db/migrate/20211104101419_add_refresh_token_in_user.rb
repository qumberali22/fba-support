class AddRefreshTokenInUser < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :refresh_token, :text
  end

  def down
    remove_column :users, :refresh_token
  end
end
