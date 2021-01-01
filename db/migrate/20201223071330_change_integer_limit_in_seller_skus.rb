class ChangeIntegerLimitInSellerSkus < ActiveRecord::Migration[5.0]
  def up
    change_column :fba_fulfillment_removal_order_details, :seller_sku_id, :integer, limit: 8
    change_column :fba_removal_shipments, :seller_sku_id, :integer, limit: 8
    change_column :financial_events, :seller_sku_id, :integer, limit: 8
    change_column :financials_data, :seller_sku_id, :integer, limit: 8
    change_column :inventory_histories, :seller_sku_id, :integer, limit: 8
    change_column :mws_order_items, :seller_sku_id, :integer, limit: 8
    change_column :vendoritems, :seller_sku_id, :integer, limit: 8
  end

  def down
    change_column :fba_fulfillment_removal_order_details, :seller_sku_id, :integer
    change_column :fba_removal_shipments, :seller_sku_id, :integer
    change_column :financial_events, :seller_sku_id, :integer
    change_column :financials_data, :seller_sku_id, :integer
    change_column :inventory_histories, :seller_sku_id, :integer
    change_column :mws_order_items, :seller_sku_id, :integer
    change_column :vendoritems, :seller_sku_id, :integer
  end
end
