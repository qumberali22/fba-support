class UpdateSellerSkuIdColumnDetail < ActiveRecord::Migration[5.0]
  def up
    change_column :seller_skus, :id, :bigint, auto_increment: true
  end

  def down
    change_column :seller_skus, :id, :integer
  end
end
