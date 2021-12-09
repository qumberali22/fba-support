class AddPictureChargesInShipmentInvoiceItem < ActiveRecord::Migration[5.0]
  def up
    add_column :shipment_invoice_items, :picture_cost, :float, default: 0
  end

  def down
    remove_column :shipment_invoice_items, :picture_cost
  end
end
