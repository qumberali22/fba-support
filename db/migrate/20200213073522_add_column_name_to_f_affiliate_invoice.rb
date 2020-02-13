class AddColumnNameToFAffiliateInvoice < ActiveRecord::Migration[5.0]
  def change
    add_column :affiliate_invoices, :name, :string
  end
end
