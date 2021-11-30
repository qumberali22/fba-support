class AddPreProcessedFileUrlInFileUpload < ActiveRecord::Migration[5.0]
  def up
    add_column :file_uploads, :processing_file_url, :string
  end

  def down
    remove_column :file_uploads, :processing_file_url
  end
end
