class AddColumnToRemovalShipment < ActiveRecord::Migration[5.0]
  def up
    add_column :fba_removal_shipments, :removal_order_type, :string
  end

  def down
    remove_column :fba_removal_shipments, :removal_order_type
  end
end
