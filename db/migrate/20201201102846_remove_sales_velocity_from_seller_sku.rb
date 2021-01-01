class RemoveSalesVelocityFromSellerSku < ActiveRecord::Migration[5.0]
  def up
    remove_column :seller_skus, :sales_velocity
  end

  def down
    add_column :seller_skus, :sales_velocity, :float
  end
end
