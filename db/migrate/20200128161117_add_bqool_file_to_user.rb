class AddBqoolFileToUser < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :bqool_file_path, :string
  end
end
