class AddColunmToFileUpload < ActiveRecord::Migration[5.0]
  def up
    add_column :file_uploads, :outer_category_last_processed_at, :datetime, default: -> { 'CURRENT_TIMESTAMP' }
  end

  def down
    remove_column :file_uploads, :outer_category_last_processed_at
  end
end
