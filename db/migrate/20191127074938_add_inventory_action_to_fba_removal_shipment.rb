class AddInventoryActionToFbaRemovalShipment < ActiveRecord::Migration[5.0]
  def up
    add_column :fba_removal_shipments, :inventory_action, :string
  end

  def down
    remove_column :fba_removal_shipments, :inventory_action
  end
end
