class AddSellerSkuIdToVendor < ActiveRecord::Migration[5.0]
  def change
    add_column :vendors, :seller_sku_id, :integer
    add_index :vendors, :seller_sku_id
  end
end
