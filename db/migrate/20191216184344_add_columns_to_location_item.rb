class AddColumnsToLocationItem < ActiveRecord::Migration[5.0]
  def up
    add_column :location_items, :relist_status, :string
    add_column :location_items, :relist_asin, :string
    add_column :location_items, :relist_sku, :string
    add_column :location_items, :relist_message, :string
  end

  def down
    remove_column :location_items, :relist_status
    remove_column :location_items, :relist_asin
    remove_column :location_items, :relist_sku
    remove_column :location_items, :relist_message
  end
end
