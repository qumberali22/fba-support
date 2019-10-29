class AddInboundShipmentItemIdToInvoiceItem < ActiveRecord::Migration[5.0]
  def change
    add_column :shipment_invoice_items, :inbound_shipment_item_id, :integer
  end
end
