class CreateFinancialsData < ActiveRecord::Migration[5.0]
  def change
    create_table :financials_data do |t|
      t.string      :asin
      t.string      :sku
      t.float       :total_amazon_fee, default: 0.0
      t.float       :total_fee, default: 0.0
      t.float       :total_gross_profit, default: 0.0
      t.float       :total_net_profit, default: 0.0
      t.float       :total_orders, default: 0.0
      t.float       :total_other_finances, default: 0.0
      t.float       :total_principal_fee, default: 0.0
      t.float       :total_comission_fee, default: 0.0
      t.float       :total_tax_fee, default: 0.0
      t.float       :total_shipping_charge_fee, default: 0.0
      t.float       :total_shipping_charge_back_fee, default: 0.0
      t.float       :total_variable_closing_fee, default: 0.0
      t.float       :total_refund_commission, default: 0.0
      t.float       :total_shipping_tax, default: 0.0
      t.float       :total_amount, default: 0.0
      t.float       :total_gift_wrap, default: 0.0
      t.float       :total_gift_wrap_tax, default: 0.0
      t.float       :total_gift_wrap_charge_back, default: 0.0
      t.datetime    :purchase_date
      t.timestamps
    end
  end
end
