class AddColumnStrandedReasonToSellerSkus < ActiveRecord::Migration[5.0]
  def up
    add_column :seller_skus, :stranded_reason, :string
  end

  def down
    remove_column :seller_skus, :stranded_reason
  end
end
