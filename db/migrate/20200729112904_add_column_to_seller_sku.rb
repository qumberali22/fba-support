class AddColumnToSellerSku < ActiveRecord::Migration[5.0]
  def up
    add_column :seller_skus, :quanity_to_be_expired_in_month, :integer
  end

  def down
    remove_column :seller_skus, :quanity_to_be_expired_in_month
  end
end
