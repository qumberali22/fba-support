class AddColumnsToFbaRemovals < ActiveRecord::Migration[5.0]
  def up
    add_reference :fba_fulfillment_removal_order_details, :seller_sku, index: true
    add_column :fba_removal_shipments, :fnsku, :string
  end

  def down
    remove_column :fba_removal_shipments, :seller_sku_id
    remove_column :fba_removal_shipments, :fnsku
  end
end
