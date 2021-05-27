class AddUniqeIndexOnLocationItem < ActiveRecord::Migration[5.0]
  def up
    add_index :location_items, [:location_id, :user_id, :warehouse_id, :storeditem_id, :outbound_shipment_id], name: :unique_location_item, unique: true
  end

  def down
    remove_index :location_items, [:location_id, :user_id, :warehouse_id, :storeditem_id, :outbound_shipment_id]
  end
end
