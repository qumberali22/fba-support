class AddRefundColumnsToCombinedData < ActiveRecord::Migration[5.0]
  def up
    add_column :financials_data, :refund_total_amazon_fee, :float
    add_column :financials_data, :refund_total_orders, :integer
    add_column :financials_data, :refund_total_taxes, :float
    add_column :financials_data, :refund_total_promotions, :float
    add_column :financials_data, :refund_total_other_finances, :float
  end

  def down
    remove_column :financials_data, :refund_total_amazon_fee
    remove_column :financials_data, :refund_total_orders
    remove_column :financials_data, :refund_total_taxes
    remove_column :financials_data, :refund_total_promotions
    remove_column :financials_data, :refund_total_other_finances
  end
end

