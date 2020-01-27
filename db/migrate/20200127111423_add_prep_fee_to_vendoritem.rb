class AddPrepFeeToVendoritem < ActiveRecord::Migration[5.0]
  def change
    add_column :vendorasins, :prep_fee, :float
    puts "VENDOR ASIN COLUMN ADDED"
    add_column :vendoritems, :prep_fee, :float
    add_column :vendoritems, :inbound_fee, :float
    puts "VENDOR ITEM COLUMN ADDED"

    add_column :file_uploads, :inbound_fee, :float
    add_column :file_uploads, :real_prep_fee, :boolean, default: false
  end
end
