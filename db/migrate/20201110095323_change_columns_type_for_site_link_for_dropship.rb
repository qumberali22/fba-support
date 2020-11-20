class ChangeColumnsTypeForSiteLinkForDropship < ActiveRecord::Migration[5.0]
  def up
    remove_index :drop_ship_mappings, name: "user_drop_ship_map" if index_exists?(:drop_ship_mappings, [:user_id, :site_name, :site_identifier, :amazon_identifier], name: "user_drop_ship_map")
    change_column :drop_ship_mappings, :site_identifier, :text
    add_index :drop_ship_mappings, [:user_id, :site_name, :site_identifier, :amazon_identifier], unique: true, name: 'user_drop_ship_map', length: {site_identifier: 200}
  end

  def down
    remove_index :drop_ship_mappings, name: "user_drop_ship_map" if index_exists?(:drop_ship_mappings, [:user_id, :site_name, :site_identifier, :amazon_identifier], name: "user_drop_ship_map")
    change_column :drop_ship_mappings, :site_identifier, :string, limit: 255
    add_index :drop_ship_mappings, [:user_id, :site_name, :site_identifier, :amazon_identifier], unique: true, name: 'user_drop_ship_map'
  end
end
