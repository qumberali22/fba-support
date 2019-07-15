class AddMyPriceToSellerSku < ActiveRecord::Migration[5.0]
  def change
    add_column :seller_skus, :my_price, :float, default: 0.0
  end
end
