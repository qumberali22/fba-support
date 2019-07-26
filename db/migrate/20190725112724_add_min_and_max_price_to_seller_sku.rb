class AddMinAndMaxPriceToSellerSku < ActiveRecord::Migration[5.0]
  def change
    add_column :seller_skus, :min_price, :float, default: 0.0
    add_column :seller_skus, :max_price, :float, default: 0.0
  end
end
