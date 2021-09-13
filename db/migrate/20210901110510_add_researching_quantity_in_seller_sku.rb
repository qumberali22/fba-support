class AddResearchingQuantityInSellerSku < ActiveRecord::Migration[5.0]
  def up
    add_column :seller_skus, :researching_quantity, :integer, default: 0
  end

  def down
    remove_column :seller_skus, :researching_quantity
  end
end
