class RenameInforedKeyInUser < ActiveRecord::Migration[5.0]
  def up
    rename_column :users, :informed_api_key, :informed_marketplace_id
  end

  def down
    rename_column :table, :informed_marketplace_id, :informed_api_key
  end
end
