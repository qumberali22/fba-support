class AddUniqIndexInOrderItems < ActiveRecord::Migration[5.0]
  def up
    add_index :mws_order_items, [:sku, :mws_order_id], unique: true
  end

  def down
    remove_index "mws_order_items", name: "index_mws_order_items_on_sku_and_mws_order_id"
  end
end
