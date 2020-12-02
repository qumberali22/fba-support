class AddVendorInvoicedAmountToOrderInvoices < ActiveRecord::Migration[5.0]
  def up
    add_column :order_invoices, :vendor_invoiced_amount, :float
  end

  def down
    remove_column :order_invoices, :vendor_invoiced_amount
  end
end
