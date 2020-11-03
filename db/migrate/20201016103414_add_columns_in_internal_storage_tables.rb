class AddColumnsInInternalStorageTables < ActiveRecord::Migration[5.0]
  def up
    add_column :locations, :warehouse_id, :integer
    add_column :location_items, :warehouse_id, :integer
  end

  def down
    remove_column :locations, :warehouse_id
    remove_column :location_items, :warehouse_id
  end
end
