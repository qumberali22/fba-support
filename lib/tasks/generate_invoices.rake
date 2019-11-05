namespace :generate_invoices do
  desc "Pulls daily inventory and syncs it with SKUs"
  task execute: :environment do
    processed_shipments = processed_shipments = InboundShipment.where(shipment_status: ["SHIPPED", "CLOSED"]).joins(inbound_shipment_items: {pending_po: {vendoritem: :seller_sku}}).distinct
    shipments_with_invoices = processed_shipments.joins(:ship_cus_invoice)
    shipments_without_invoices = processed_shipments.where.not(id: shipments_with_invoices.ids)
    shipments_without_invoices.distinct.each do |shipment|
      shipment.generate_invoice
    end
    shipments_with_new_invoices = processed_shipments.joins(:shipment_invoice)
    shipments_without_new_invoices = processed_shipments.where.not(id: shipments_with_new_invoices.ids)
    shipments_without_new_invoices.distinct.each do |shipment|
      shipment.generate_shipment_invoice
    end
  end
end
