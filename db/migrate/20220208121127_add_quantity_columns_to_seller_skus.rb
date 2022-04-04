class AddQuantityColumnsToSellerSkus < ActiveRecord::Migration[5.0]
  def change
    add_column :seller_skus, :inbound_receiving_quantity, :integer
    add_column :seller_skus, :inbound_shipped_quantity, :integer
    add_column :seller_skus, :inbound_working_quantity, :integer
  end
end
