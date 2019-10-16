class RemoveColumnsAndAddAggregteColumnsToFinancialEvent < ActiveRecord::Migration[5.0]
  def change
    if column_exists? :financials_data, :total_principal_fee
      remove_column :financials_data, :total_principal_fee, :float
    end
    if column_exists? :financials_data, :total_comission_fee
      remove_column :financials_data, :total_comission_fee, :float
    end
    if column_exists? :financials_data, :total_tax_fee
      remove_column :financials_data, :total_tax_fee, :float
    end
    if column_exists? :financials_data, :total_shipping_charge_fee
      remove_column :financials_data, :total_shipping_charge_fee, :float
    end
    if column_exists? :financials_data, :total_shipping_charge_back_fee
      remove_column :financials_data, :total_shipping_charge_back_fee, :float
    end
    if column_exists? :financials_data, :total_variable_closing_fee
      remove_column :financials_data, :total_variable_closing_fee, :float
    end
    if column_exists? :financials_data, :total_refund_commission
      remove_column :financials_data, :total_refund_commission, :float
    end
    if column_exists? :financials_data, :total_shipping_tax
      remove_column :financials_data, :total_shipping_tax, :float
    end
    if column_exists? :financials_data, :total_amount
      remove_column :financials_data, :total_amount, :float
    end
    if column_exists? :financials_data, :total_gift_wrap
      remove_column :financials_data, :total_gift_wrap, :float
    end
    if column_exists? :financials_data, :total_gift_wrap_tax
      remove_column :financials_data, :total_gift_wrap_tax, :float
    end
    if column_exists? :financials_data, :total_gift_wrap_charge_back
      remove_column :financials_data, :total_gift_wrap_charge_back, :float
    end

    unless column_exists? :financials_data, :total_amazon_fee
      add_column :financials_data, :total_amazon_fee, :float, default: 0.0
    end
    unless column_exists? :financials_data, :total_taxes
      add_column :financials_data, :total_taxes, :float, default: 0.0
    end
    unless column_exists? :financials_data, :total_promotions
      add_column :financials_data, :total_promotions, :float, default: 0.0
    end
    unless column_exists? :financials_data, :total_other_finances
      add_column :financials_data, :total_other_finances, :float, default: 0.0
    end
  end
end
