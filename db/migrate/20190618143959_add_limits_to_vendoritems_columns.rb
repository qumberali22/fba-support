class AddLimitsToVendoritemsColumns < ActiveRecord::Migration[5.0]
  def self.up
    change_column :vendoritems, :asin, :string, limit: 11
    change_column :vendoritems, :upc, :string, limit: 20
    change_column :vendoritems, :vendorsku, :string, limit: 120
  end

  def self.down
    change_column :vendoritems, :asin, :string, limit: nil
    change_column :vendoritems, :upc, :string, limit: nil
    change_column :vendoritems, :vendorsku, :string, limit: nil
  end
end
