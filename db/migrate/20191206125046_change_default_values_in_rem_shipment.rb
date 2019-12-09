class ChangeDefaultValuesInRemShipment < ActiveRecord::Migration[5.0]
  def up
    change_column_default :fba_removal_shipments, :sellable_quantity, nil
    change_column_default :fba_removal_shipments, :unsellable_quantity, nil
  end

  def down
    change_column_default :fba_removal_shipments, :sellable_quantity, 0
    change_column_default :fba_removal_shipments, :unsellable_quantity, 0
  end
end
