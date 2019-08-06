class AddFullfillmentQuantityToSellerSkus < ActiveRecord::Migration[5.0]
  def change
    add_column :seller_skus, :final_fullfillable_quantity, :integer, default: 0
  end
end
