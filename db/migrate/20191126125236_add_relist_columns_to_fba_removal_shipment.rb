class AddRelistColumnsToFbaRemovalShipment < ActiveRecord::Migration[5.0]
  def change
    add_column :fba_removal_shipments, :relist_status, :string
    add_column :fba_removal_shipments, :relist_asin, :string
    add_column :fba_removal_shipments, :relist_sku, :string
    add_column :fba_removal_shipments, :relist_message, :string
    add_column :fba_removal_shipments, :fulfilled, :boolean, default: false
  end
end
