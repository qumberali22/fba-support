class AddBundleQuantityToDropShipMappings < ActiveRecord::Migration[5.0]
  def up
    add_column :drop_ship_mappings, :bundle_quantity, :integer

  end

  def down
    remove_column :drop_ship_mappings , :bundle_quantity
  end
end
