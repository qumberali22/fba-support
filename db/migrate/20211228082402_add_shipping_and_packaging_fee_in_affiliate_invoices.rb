class AddShippingAndPackagingFeeInAffiliateInvoices < ActiveRecord::Migration[5.0]
  def up
    add_column :affiliate_invoices, :total_shipping_fee, :float, defualt: 0
    add_column :affiliate_invoices, :total_packaging_fee, :float, defualt: 0
  end

  def down
    remove_column :affiliate_invoices, :total_shipping_fee
    remove_column :affiliate_invoices, :total_packaging_fee
  end
end
