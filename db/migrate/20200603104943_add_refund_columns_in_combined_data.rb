class AddRefundColumnsInCombinedData < ActiveRecord::Migration[5.0]
  def up
    add_column :financials_data, :refund_units, :integer
    add_column :financials_data, :refund_cost, :float
    add_column :financials_data, :refund_sale, :float
  end

  def down
    remove_column :financials_data, :refund_units
    remove_column :financials_data, :refund_cost
    remove_column :financials_data, :refund_sale
  end
end
