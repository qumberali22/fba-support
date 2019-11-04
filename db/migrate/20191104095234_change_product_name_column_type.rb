class ChangeProductNameColumnType < ActiveRecord::Migration[5.0]
  def change
    change_column :mws_order_items, :product_name, :text
  end
end
