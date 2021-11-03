class AddColumnTypeInFileUpload < ActiveRecord::Migration[5.0]
  def up
    add_column :file_uploads, :file_type, :string
  end

  def down
    remove_column :file_uploads, :file_type
  end
end
