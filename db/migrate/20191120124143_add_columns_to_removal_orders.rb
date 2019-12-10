class AddColumnsToRemovalOrders < ActiveRecord::Migration[5.0]
  def up
    add_column :fba_fulfillment_removal_order_details, :relist_asin, :string
    add_column :fba_fulfillment_removal_order_details, :relist_sku, :string
  end

  def down
    remove_column :fba_fulfillment_removal_order_details, :relist_asin
    remove_column :fba_fulfillment_removal_order_details, :relist_sku
  end
end
