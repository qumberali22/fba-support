class AddFeesToSellerSku < ActiveRecord::Migration[5.0]
  def change
    unless column_exists? :seller_skus, :expected_fullfillment_fee
      add_column :seller_skus, :expected_fullfillment_fee, :float, default: 0.0
    end
    unless column_exists? :seller_skus, :expected_order_handling_fee
      add_column :seller_skus, :expected_order_handling_fee, :float, default: 0.0
    end
    unless column_exists? :seller_skus, :expected_pick_pack_fee
      add_column :seller_skus, :expected_pick_pack_fee, :float, default: 0.0
    end
    unless column_exists? :seller_skus, :expected_referral_fee
      add_column :seller_skus, :expected_referral_fee, :float, default: 0.0
    end
    unless column_exists? :seller_skus, :expected_weight_handling_fee
      add_column :seller_skus, :expected_weight_handling_fee, :float, default: 0.0
    end
  end
end
