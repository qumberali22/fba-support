class AddColumnsToAffiliateInvoice < ActiveRecord::Migration[5.0]
  def change
    add_column :affiliate_invoices, :pdf_url, :string
    add_column :affiliate_invoices, :csv_url, :string
  end
end
