class ChangeSellerSkuIdColumnType < ActiveRecord::Migration[5.0]
  def up
    change_column :seller_skus, :id, :bigint
  end

  def down
    change_column :seller_skus, :id, :integer
  end
end
