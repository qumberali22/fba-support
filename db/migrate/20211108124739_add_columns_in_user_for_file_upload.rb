class AddColumnsInUserForFileUpload < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :columns_not_required_for_amazon_file, :text
    add_column :users, :columns_not_required_for_walmart_file, :text
  end

  def down
    remove_column :users, :columns_not_required_for_amazon_file
    remove_column :users, :columns_not_required_for_walmart_file
  end
end
