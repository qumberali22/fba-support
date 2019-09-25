class CreateFileUploadEntries < ActiveRecord::Migration[5.0]
  def change
    create_table :file_upload_entries do |t|
      t.integer  :file_upload_id
      t.integer  :entry_id
      t.float    :cost
      t.integer  :pack_count
      t.timestamps
    end
  end
end
