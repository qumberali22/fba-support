class AddIndexesForFileUploads < ActiveRecord::Migration[5.0]
  def change
    unless ActiveRecord::Base.connection.index_exists? :file_upload_entries, [:file_upload_id]
      add_index :file_upload_entries, :file_upload_id
    end
    unless ActiveRecord::Base.connection.index_exists? :file_upload_entries, [:entry_id]
      add_index :file_upload_entries, :entry_id
    end
    unless ActiveRecord::Base.connection.index_exists? :file_upload_entries, [:vendor_sku]
      add_index :file_upload_entries, :vendor_sku
    end
    unless ActiveRecord::Base.connection.index_exists? :file_uploads, [:user_id]
      add_index :file_uploads, :user_id
    end
    unless ActiveRecord::Base.connection.index_exists? :file_uploads, [:vendor_id]
      add_index :file_uploads, :vendor_id
    end
    unless ActiveRecord::Base.connection.index_exists? :entries, [:vendorasin_id]
      add_index :entries, :vendorasin_id
    end
  end
end
