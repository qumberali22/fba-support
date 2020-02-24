class AddTimeStampForPrepFeeToFileUploads < ActiveRecord::Migration[5.0]
  def change
    add_column :file_uploads, :prep_details_last_processed_at, :datetime, default: -> { 'CURRENT_TIMESTAMP' }
  end
end
