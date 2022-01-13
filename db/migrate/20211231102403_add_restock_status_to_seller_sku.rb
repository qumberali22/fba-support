class AddRestockStatusToSellerSku < ActiveRecord::Migration[5.0]
  def change
    add_column :seller_skus, :restock_status, :boolean, default: true
  end
end
