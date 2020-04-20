class AddPaymentDetailsToInvoices < ActiveRecord::Migration[5.0]
  def change
    add_column :shipment_invoices, :default_source_bank, :boolean, default: false
    add_column :shipment_invoices, :source_last_four, :string

    add_column :removal_invoices, :default_source_bank, :boolean, default: false
    add_column :removal_invoices, :source_last_four, :string

    add_column :storage_invoices, :default_source_bank, :boolean, default: false
    add_column :storage_invoices, :source_last_four, :string
  end
end
