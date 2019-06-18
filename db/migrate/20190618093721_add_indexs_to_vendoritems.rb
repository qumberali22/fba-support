class AddIndexsToVendoritems < ActiveRecord::Migration[5.0]
  def change
    add_index :vendoritems, [:asin, :upc]
  end
end
