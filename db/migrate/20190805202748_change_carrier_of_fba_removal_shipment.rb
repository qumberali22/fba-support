class ChangeCarrierOfFbaRemovalShipment < ActiveRecord::Migration[5.0]
  def up
    change_column :fba_removal_shipments, :carrier, :string, :limit => 70
  end

  def down
    change_column :fba_removal_shipments, :carrier, :string, :limit => 20
  end
end
