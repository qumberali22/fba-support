class AddUnsellablequantityToSellerSku < ActiveRecord::Migration[5.0]
  def change
    add_column :seller_skus, :unsellable_quantity, :integer, default: 0
  end
end
