class AddCostsToSellerSkus < ActiveRecord::Migration[5.0]
  def change
    add_column :seller_skus, :cost, :float, default: 0.0
    add_column :seller_skus, :profit, :float, default: 0.0
    add_column :seller_skus, :margin, :float, default: 0.0

    add_index :seller_skus, :cost
    add_index :seller_skus, :profit
    add_index :seller_skus, :margin
  end
end
