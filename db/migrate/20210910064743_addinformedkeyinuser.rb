class Addinformedkeyinuser < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :informed_marketplace_key, :string
  end

  def down
    remove_column :users, :informed_marketplace_key
  end
end
