class AddIndexsToVendoritems < ActiveRecord::Migration[5.0]
  def change
    add_index :vendoritems, [:asin, :upc, :vendorsku, :vendor_id], unique: true
  end
end
