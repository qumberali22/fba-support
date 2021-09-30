class AddColumnInvoiceTypeInAffiliateInvoices < ActiveRecord::Migration[5.0]
  def up
    add_column :affiliate_invoices, :invoice_type, :string
  end

  def down
    remove_column :affiliate_invoices, :invoice_type
  end
end
