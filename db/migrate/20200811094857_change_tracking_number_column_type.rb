class ChangeTrackingNumberColumnType < ActiveRecord::Migration[5.0]
  def up
    remove_index :fba_removal_shipments, name: "unique_index"
    change_column :fba_removal_shipments, :tracking_number, :text
  end

  def down
    change_column :fba_removal_shipments, :tracking_number, :string
  end
end
