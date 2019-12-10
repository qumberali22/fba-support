class AddRepricingFilePathToUser < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :repricing_file_path, :string
  end
end
