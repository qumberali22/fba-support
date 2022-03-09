class AddTotalQuantityInSellerSkus < ActiveRecord::Migration[5.0]
  def change
    add_column :seller_skus, :total_quantity, :integer
  end
end
