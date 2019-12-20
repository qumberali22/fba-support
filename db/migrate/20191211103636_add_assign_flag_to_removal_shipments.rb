class AddAssignFlagToRemovalShipments < ActiveRecord::Migration[5.0]
  def change
    add_column :fba_removal_shipments, :assign_to_same_shipments, :boolean, default: false
  end
end
