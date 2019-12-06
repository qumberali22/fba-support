class AddInventoryActionDoneToFbaRemovalShipment < ActiveRecord::Migration[5.0]
  def change
    add_column :fba_removal_shipments, :inventory_action_completed, :boolean, default: false
  end
end
