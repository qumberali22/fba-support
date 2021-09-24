class AddPrepFeeColumnInSellerSku < ActiveRecord::Migration[5.0]
  def up
    add_column :seller_skus, :prep_fee, :float
  end

  def down
    remove_column :seller_skus, :prep_fee
  end
end

