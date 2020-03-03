class AddStockColumnsToAffiliateInvoice < ActiveRecord::Migration[5.0]
  def change
    add_column :affiliate_invoices, :units_inbound, :integer
    add_column :affiliate_invoices, :units_instock, :integer
  end
end
