class CreateFulfilledRemovalOrders < ActiveRecord::Migration[5.0]
  def change
    create_table :fulfilled_removal_orders do |t|
      t.string  :order_id
      t.string  :sku
      t.timestamps
    end
  end
end
