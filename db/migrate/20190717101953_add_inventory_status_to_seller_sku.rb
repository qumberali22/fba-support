class AddInventoryStatusToSellerSku < ActiveRecord::Migration[5.0]
  def change
    add_column :seller_skus, :status, :string
  end
end
