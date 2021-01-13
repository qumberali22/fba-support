class AddIsWalmartPlusAccountToDropShipMappings < ActiveRecord::Migration[5.0]
  def up
    add_column :drop_ship_mappings, :is_walmart_plus_account, :boolean, default: false
  end

  def down
    remove_column :drop_ship_mappings, :is_walmart_plus_account
  end
end
