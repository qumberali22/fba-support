class AddVendorIndexesToVendoritems < ActiveRecord::Migration[5.0]
  def change
    add_index :vendoritems, [:vendorasin_id, :vendor_id], unique: true
    add_index :vendoritems, [:vendorsku]
  end
end
