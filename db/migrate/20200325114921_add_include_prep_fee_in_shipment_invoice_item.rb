class AddIncludePrepFeeInShipmentInvoiceItem < ActiveRecord::Migration[5.0]
  def change
    add_column :shipment_invoice_items, :include_prep_fee, :boolean, default: true
  end
end
