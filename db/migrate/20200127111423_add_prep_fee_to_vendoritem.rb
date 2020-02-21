class AddPrepFeeToVendoritem < ActiveRecord::Migration[5.0]
  def change
    unless column_exists? :vendorasins, :prep_instructions
      add_column :vendorasins, :prep_instructions, :string
    end
    puts "VENDOR ASIN COLUMN ADDED"
    unless column_exists? :vendoritems, :inbound_fee
      add_column :vendoritems, :inbound_fee, :float
    end

    puts "VENDOR ITEM COLUMN ADDED"
    unless column_exists? :file_uploads, :inbound_fee
      add_column :file_uploads, :inbound_fee, :float
    end
    unless column_exists? :file_uploads, :real_prep_fee
      add_column :file_uploads, :real_prep_fee, :boolean, default: false
    end
  end
end
