namespace :generate_invoices do
  desc "Pulls daily inventory and syncs it with SKUs"
  task execute: :environment do
    processed_shipments = InboundShipment.where(shipment_status: ["SHIPPED", "CLOSED"])
    shipments_with_invoices = processed_shipments.joins(:ship_cus_invoice)
    shipments_without_invoices = processed_shipments.where.not(id: shipments_with_invoices.ids)
    shipments_without_invoices.each do |shipment|
      invoice = shipment.build_ship_cus_invoice
      invoice.update(invoice_name: invoice.generate_invoice_name)
    end
  end
end
