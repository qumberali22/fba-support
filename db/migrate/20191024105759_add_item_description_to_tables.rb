class AddItemDescriptionToTables < ActiveRecord::Migration[5.0]
  def up
    add_column :file_upload_entries, :item_description, :text
    add_column :vendoritems, :item_description, :text
  end

  def down
    remove_column :file_upload_entries, :item_description
    remove_column :vendoritems, :item_description
  end
end
