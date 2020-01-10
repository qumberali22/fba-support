class AddColumnStatusToStorageInvoiceLineItem < ActiveRecord::Migration[5.0]
  def change
    add_column :storage_invoice_line_items, :in_use, :boolean, default: true
  end
end
