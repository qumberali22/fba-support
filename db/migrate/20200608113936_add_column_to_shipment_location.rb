class AddColumnToShipmentLocation < ActiveRecord::Migration[5.0]
  def up
    add_column :shipment_locations, :assigned_by, :integer
  end

  def down
    remove_column :shipment_locations, :assigned_by
  end
end
