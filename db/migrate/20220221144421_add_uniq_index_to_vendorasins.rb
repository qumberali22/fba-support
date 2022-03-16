class AddUniqIndexToVendorasins < ActiveRecord::Migration[5.0]
  def up
    remove_index :vendorasins, :asin
    add_index :vendorasins, [:asin, :marketplace_id], unique: true
  end

  def down
    add_index :vendorasins, :asin, unique: true
    remove_index :vendorasins, [:asin, :marketplace_id]
  end
end
