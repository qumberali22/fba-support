class ChangeTrackingNumberType < ActiveRecord::Migration[5.0]
  def up
    change_column :pending_po_index_arriveds, :tracking_number, :text
  end

  def down
    change_column :pending_po_index_arriveds, :tracking_number, :string
  end
end
