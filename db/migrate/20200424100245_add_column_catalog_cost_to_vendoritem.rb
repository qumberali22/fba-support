class AddColumnCatalogCostToVendoritem < ActiveRecord::Migration[5.0]
  def up
    add_column :vendoritems, :catalog_cost, :float, default: 0.0
  end

  def down
    remove_column :vendoritems, :catalog_cost, :float, default: 0.0
  end
end
