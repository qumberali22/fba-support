class AddPackCountToSellerSku < ActiveRecord::Migration[5.0]
  def up
    add_column :seller_skus, :pack_count, :integer, default: 1
  end

  def down
    remove_column :seller_skus, :pack_count
  end
end
