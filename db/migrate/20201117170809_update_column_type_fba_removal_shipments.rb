class UpdateColumnTypeFbaRemovalShipments < ActiveRecord::Migration[5.0]
  def up
    change_column :fba_removal_shipments, :carrier, :text
  end

  def down
    change_column :fba_removal_shipments, :carrier, :string
  end
end
