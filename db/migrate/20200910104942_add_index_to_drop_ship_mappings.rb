class AddIndexToDropShipMappings < ActiveRecord::Migration[5.0]
  def up
    add_index :drop_ship_mappings, [:user_id, :site_name, :site_identifier, :amazon_identifier], unique: true, name: 'user_drop_ship_map'
  end

  def down
    remove_index :drop_ship_mappings, name: :user_drop_ship_map
  end
end
