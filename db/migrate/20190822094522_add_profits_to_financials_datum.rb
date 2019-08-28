class AddProfitsToFinancialsDatum < ActiveRecord::Migration[5.0]
  def change
    add_column :financials_data, :total_sale_price_profit, :float, default: 0.0
    add_column :financials_data, :total_buy_box_profit, :float, default: 0.0
    add_column :financials_data, :total_income, :float, default: 0.0

    add_index :financials_data, :total_sale_price_profit
    add_index :financials_data, :total_buy_box_profit
    add_index :financials_data, :total_income
  end
end
