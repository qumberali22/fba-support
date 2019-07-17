class AddIndexForStatusToSellerSku < ActiveRecord::Migration[5.0]
  def change
    add_index :seller_skus, :status
  end
end
