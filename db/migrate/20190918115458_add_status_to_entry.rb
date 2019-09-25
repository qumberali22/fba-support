class AddStatusToEntry < ActiveRecord::Migration[5.0]
  def change
    add_column :file_uploads, :status, :string
    add_column :file_upload_entries, :vendoritem_id, :integer

    add_index :file_uploads, :status
    add_index :file_upload_entries, :vendoritem_id
  end
end
