class AddRetailerPurchaseCostToOrderItems < ActiveRecord::Migration[5.0]
  def up
    add_column :mws_order_items, :retailer_purchase_cost, :float
  end

  def down
    remove_column :mws_order_items, :retailer_purchase_cost
  end
end
