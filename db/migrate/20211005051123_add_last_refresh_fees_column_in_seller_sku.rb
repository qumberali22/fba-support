class AddLastRefreshFeesColumnInSellerSku < ActiveRecord::Migration[5.0]
  def up
    add_column :vendorasins, :last_refresh_date_for_fees, :datetime
  end

  def down
    remove_column :vendorasins, :last_refresh_date_for_fees
  end
end
