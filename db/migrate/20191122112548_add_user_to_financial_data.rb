class AddUserToFinancialData < ActiveRecord::Migration[5.0]
  def up
    add_reference :financials_data, :user
    remove_index :financials_data, [:asin, :sku, :purchase_date]
    add_index :financials_data, [:asin, :sku, :purchase_date, :user_id], unique: true, name: 'aspu_columns_uniq_index'
    add_reference :financials_data, :seller_sku
    add_column :financials_data, :total_quantity, :integer
  end

  def down
    remove_index :financials_data, [:asin, :sku, :purchase_date, :user_id]
    add_index :financials_data, [:asin, :sku, :purchase_date], unique: true
    remove_column :financials_data, :user_id
    remove_column :financials_data, :seller_sku_id
    remove_column :financials_data, :total_quantity
  end

end
