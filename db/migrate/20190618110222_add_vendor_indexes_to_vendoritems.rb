class AddVendorIndexesToVendoritems < ActiveRecord::Migration[5.0]
  def change
    add_index :vendoritems, [:vendorsku, :vendor_id], unique: true
  end
end
