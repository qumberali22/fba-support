class AddErrorMessageToFileUploads < ActiveRecord::Migration[5.0]
  def change
    add_column :file_uploads, :error_message, :string
  end
end
