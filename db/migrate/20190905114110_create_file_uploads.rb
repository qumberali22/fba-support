class CreateFileUploads < ActiveRecord::Migration[5.0]
  def change
    create_table :file_uploads do |t|
      t.string  :file_name
      t.string  :file_url
      t.string  :output_file_url
      t.string  :output_file_name
      t.integer :user_id
      t.integer :vendor_id
      t.timestamps
    end
  end
end
