class ChangeDefaultValueofSkuPrice < ActiveRecord::Migration[5.0]
  def change
    change_column_default :seller_skus, :price, 0
  end
end
