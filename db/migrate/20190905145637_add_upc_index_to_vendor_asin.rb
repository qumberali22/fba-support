class AddUpcIndexToVendorAsin < ActiveRecord::Migration[5.0]
  def change
    add_index :vendorasins, :mpn
    add_index :vendorasins, :upc
    add_index :vendorasins, :ean
  end
end
