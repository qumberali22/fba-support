class AddVendoritemRefToStagingInventory < ActiveRecord::Migration[5.0]
  def up
    add_reference :staging_inventories, :vendoritem, foreign_key: true
  end

  def down
    remove_reference :staging_inventories, :vendoritem, foreign_key: true
  end
end
