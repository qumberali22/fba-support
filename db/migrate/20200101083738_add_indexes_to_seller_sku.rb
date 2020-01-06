class AddIndexesToSellerSku < ActiveRecord::Migration[5.0]
  def up
    add_index :seller_skus, :sku
  end

  def remove
    add_index :seller_skus, :sku
  end
end
