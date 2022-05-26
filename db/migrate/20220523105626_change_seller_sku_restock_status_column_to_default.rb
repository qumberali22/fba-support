class ChangeSellerSkuRestockStatusColumnToDefault < ActiveRecord::Migration[5.0]
  def up
    change_column :seller_skus, :restock_status, :boolean, default: true
  end

  def down
    change_column :seller_skus, :restock_status, :boolean, default: nil
  end
end
