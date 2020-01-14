class AddQuantitesToLocationItem < ActiveRecord::Migration[5.0]
  def up
    add_column :location_items, :sellable_quantity, :integer, default: 0
    add_column :location_items, :unsellable_quantity, :integer, default: 0
    add_column :location_items, :staging_quantity, :integer, default: 0
  end

  def down
    remove_column :location_items, :sellable_quantity
    remove_column :location_items, :unsellable_quantity
    remove_column :location_items, :staging_quantity
  end
end
