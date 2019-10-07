class AddProgressToFileUploads < ActiveRecord::Migration[5.0]
  def change
    add_column :file_uploads, :progress, :integer, default: 0
  end
end
