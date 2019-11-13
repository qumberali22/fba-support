class AddSingleToInvoiceItems < ActiveRecord::Migration[5.0]
  def change
    add_column :shipment_invoice_items, :single, :integer, default: 0
  end
end
