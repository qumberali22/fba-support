class AddStockDaysRemainingToSellerSku < ActiveRecord::Migration[5.0]
  def change
    add_column :seller_skus, :stock_days_remaining_for_1_days,   :integer, default: 0
    add_column :seller_skus, :stock_days_remaining_for_7_days,   :integer, default: 0
    add_column :seller_skus, :stock_days_remaining_for_30_days,  :integer, default: 0
    add_column :seller_skus, :stock_days_remaining_for_60_days,  :integer, default: 0
    add_column :seller_skus, :stock_days_remaining_for_90_days,  :integer, default: 0
    add_column :seller_skus, :stock_days_remaining_for_360_days, :integer, default: 0
  end
end
