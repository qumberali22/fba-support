class AddColumnsToDropShipMappings < ActiveRecord::Migration[5.0]
  def up
    add_column :drop_ship_mappings, :website_fetched_at, :datetime
    add_column :drop_ship_mappings, :updated_on_amazon_at, :datetime
  end

  def down
    remove_column :drop_ship_mappings, :website_fetched_at
    remove_column :drop_ship_mappings, :updated_on_amazon_at
  end
end
