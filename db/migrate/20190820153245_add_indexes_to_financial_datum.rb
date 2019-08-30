class AddIndexesToFinancialDatum < ActiveRecord::Migration[5.0]
  def change
    add_index :financials_data, :asin
    add_index :financials_data, :sku
    add_index :financials_data, :total_amazon_fee
    add_index :financials_data, :total_fee
    add_index :financials_data, :total_gross_profit
    add_index :financials_data, :total_net_profit
    add_index :financials_data, :total_orders
    add_index :financials_data, :total_other_finances
    add_index :financials_data, :total_principal_fee
    add_index :financials_data, :total_comission_fee
    add_index :financials_data, :total_tax_fee
    add_index :financials_data, :total_shipping_charge_fee
    add_index :financials_data, :total_shipping_charge_back_fee
    add_index :financials_data, :total_variable_closing_fee
    add_index :financials_data, :total_refund_commission
    add_index :financials_data, :total_shipping_tax
    add_index :financials_data, :total_amount
    add_index :financials_data, :total_gift_wrap
    add_index :financials_data, :total_gift_wrap_tax
    add_index :financials_data, :total_gift_wrap_charge_back
  end
end
