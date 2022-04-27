class AddColumnsToFinancials < ActiveRecord::Migration[5.0]
  def change
    add_column :financial_events, :packaging_fee, :float
    add_column :financial_events, :shipping_fee, :float
    add_column :financial_events, :cost, :float

    add_column :financials_data, :packaging_fee, :float
    add_column :financials_data, :shipping_fee, :float
    add_column :financials_data, :cost, :float
    add_index :financials_data, [:seller_sku_id, :user_id, :purchase_date], unique: true, name: 'user_seller_sku_date_constraint_unique'
  end
end
