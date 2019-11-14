class AddLastFileProcessedAtToFileUpload < ActiveRecord::Migration[5.0]
  def change
    add_column :file_uploads, :last_file_finalize_processed_at, :datetime, default: -> { 'CURRENT_TIMESTAMP' }
  end
end
