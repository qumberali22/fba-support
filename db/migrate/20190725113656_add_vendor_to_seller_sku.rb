class AddVendorToSellerSku < ActiveRecord::Migration[5.0]
  def up
    if column_exists? :vendors, :seller_sku_id
      remove_column :vendors, :seller_sku_id, :integer
    end
    add_column :seller_skus, :vendor_id, :integer
  end

  def down
    add_column :vendors, :seller_sku_id, :integer
    remove_column :seller_skus, :vendor_id, :integer
  end
end
