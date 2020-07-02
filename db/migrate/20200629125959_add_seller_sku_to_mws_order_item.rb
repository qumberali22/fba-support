class AddSellerSkuToMwsOrderItem < ActiveRecord::Migration[5.0]
  def up
    add_column :mws_order_items, :seller_sku_id, :integer
    remove_index "mws_order_items", name: "index_mws_order_items_on_sku_and_mws_order_id"
    add_index :mws_order_items, [:seller_sku_id, :mws_order_id], unique: true
  end

  def down
    remove_column :mws_order_items, :seller_sku_id
    add_index :mws_order_items, [:sku, :mws_order_id], unique: true
    remove_index "mws_order_items", name: "index_mws_order_items_on_seller_sku_id_and_mws_order_id"
  end

end
