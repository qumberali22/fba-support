class AddColumnSkipFromProfitToSellerSku < ActiveRecord::Migration[5.0]
  def change
    add_column :seller_skus, :skip_from_calculation, :boolean, default: false
  end
end
