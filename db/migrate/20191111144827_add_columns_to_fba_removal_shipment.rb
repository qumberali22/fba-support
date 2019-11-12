class AddColumnsToFbaRemovalShipment < ActiveRecord::Migration[5.0]
  def up
    add_column :fba_removal_shipments, :received_quantity, :integer
    add_column :fba_removal_shipments, :user_recorded_condition, :string
  end

  def down
    remove_column :fba_removal_shipments, :received_quantity
    remove_column :fba_removal_shipments, :user_recorded_condition
  end
end
