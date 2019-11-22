class AddColumnsToFbaRemShipment < ActiveRecord::Migration[5.0]
  def change
    add_column :fba_removal_shipments, :sellable_quantity, :integer, default: 0
    add_column :fba_removal_shipments, :unsellable_quantity, :integer, default: 0
    add_column :fba_removal_shipments, :user_note, :string
  end
end
