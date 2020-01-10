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

  desc "Creates storage invoices for users(run at the start of month)"
  task storage_invoices: :environment do
    continued_storage_invoices = StorageInvoice.where(month: I18n.l(1.month.ago, format: "%B"), year: I18n.l(1.month.ago, format: "%Y")).includes(:storage_invoice_line_items).where(storage_invoice_line_items: {in_use: true}).references(:storge_invoice_line_items)
    continued_storage_invoices.each do |storage_invoice|
      new_storage_invoice = storage_invoice.dup
      old_line_items = storage_invoice.storage_invoice_line_items.where(in_use: true)
      if new_storage_invoice.save
        old_line_items.each do |old_line_item|
          new_storage_invoice.storage_invoice_line_items << old_line_item.dup
        end
      end
      old_line_items.update_all(in_use: false)
    end
  end

end
