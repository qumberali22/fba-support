class AddRequestedDateToInvoices < ActiveRecord::Migration[5.0]
  def change
    add_column :shipment_invoices, :payment_requested_at, :datetime
    add_column :removal_invoices, :payment_requested_at, :datetime
    add_column :storage_invoices, :payment_requested_at, :datetime
  end
end
