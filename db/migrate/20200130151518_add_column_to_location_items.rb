class AddColumnToLocationItems < ActiveRecord::Migration[5.0]
  def up
    add_column :location_items, :item_status, :string
  end

  def down
    remove_column :location_items, :item_status
  end
end
