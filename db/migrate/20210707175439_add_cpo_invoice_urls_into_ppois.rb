class AddCpoInvoiceUrlsIntoPpois < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :cpo_invoice_urls, :text
  end

  def down
    remove_column :pending_po_indices, :cpo_invoice_urls
  end
end
