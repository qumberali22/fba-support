class AddColumnsToFinancials < ActiveRecord::Migration[5.0]
  def change
    add_column :financial_events, :packaging_fee, :float
    add_column :financial_events, :shipping_fee, :float

    add_column :financials_data, :packaging_fee, :float
    add_column :financials_data, :shipping_fee, :float
  end
end
