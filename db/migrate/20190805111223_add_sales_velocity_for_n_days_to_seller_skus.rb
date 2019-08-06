class AddSalesVelocityForNDaysToSellerSkus < ActiveRecord::Migration[5.0]
  def change
    add_column :seller_skus, :sales_velocity_for_1_days, :float, default: 0.0
    add_column :seller_skus, :sales_velocity_for_7_days, :float, default: 0.0
    add_column :seller_skus, :sales_velocity_for_30_days, :float, default: 0.0
    add_column :seller_skus, :sales_velocity_for_60_days, :float, default: 0.0
    add_column :seller_skus, :sales_velocity_for_90_days, :float, default: 0.0
    add_column :seller_skus, :sales_velocity_for_360_days, :float, default: 0.0
  end
end
