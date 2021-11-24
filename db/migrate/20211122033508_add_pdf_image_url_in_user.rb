class AddPdfImageUrlInUser < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :pdf_image_url, :text
  end

  def down
    remove_column :users, :pdf_image_url
  end
end
