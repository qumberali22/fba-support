class AddTotalFbaFeeToSellerSkus < ActiveRecord::Migration[5.0]
  def change
    add_column :seller_skus, :total_fba_fee, :float, default: 0.0
  end
end
