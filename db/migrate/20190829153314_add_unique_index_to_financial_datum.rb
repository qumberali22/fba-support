class AddUniqueIndexToFinancialDatum < ActiveRecord::Migration[5.0]
  def change
    add_index :financials_data, [:asin, :sku, :purchase_date], unique: true
  end
end
