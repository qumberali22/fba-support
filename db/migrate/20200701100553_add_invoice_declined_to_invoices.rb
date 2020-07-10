class AddInvoiceDeclinedToInvoices < ActiveRecord::Migration[5.0]
  def change
    add_column :shipment_invoices, :declined, :boolean, default: false
    add_column :removal_invoices,  :declined, :boolean, default: false
    add_column :storage_invoices,  :declined, :boolean, default: false
  end
end
