class AddVendorSkuToFileUploadEntries < ActiveRecord::Migration[5.0]
  def change
    add_column :file_upload_entries, :vendor_sku, :string
  end
end
