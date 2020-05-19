class AddColumnStrandedToSellerSku < ActiveRecord::Migration[5.0]
  def up
    add_column :seller_skus, :stranded, :boolean, default: false
  end

  def down
    remove_column :seller_skus, :stranded, :boolean, default: false
  end
end
