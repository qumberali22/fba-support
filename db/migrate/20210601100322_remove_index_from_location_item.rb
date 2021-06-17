class RemoveIndexFromLocationItem < ActiveRecord::Migration[5.0]
  def change
    remove_index :location_items, name: "unique_location_item"
  end

end
