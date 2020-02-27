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
    month = I18n.l(1.month.ago, format: "%B")
    year = I18n.l(1.month.ago, format: "%Y")
    continued_storage_invoices = StorageInvoice.where(month: month, year: year).includes(:storage_invoice_line_items).where(storage_invoice_line_items: {in_use: true}).references(:storge_invoice_line_items)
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
    %w[StorageInvoice RemovalInvoice].each do |invoice|
      CloseInvoicesService.new.start(invoice, month, year)
    end
  end

  task affiliate_invoices: :environment do
    month = I18n.l(1.month.ago, format: "%B")
    year = I18n.l(1.month.ago, format: "%Y")
    User.affiliate_managers.includes(:affiliates).each do |manager|
      manager.affiliates.each do |affiliate|
        sales_data = affiliate.sales_data(1.month.ago.beginning_of_month, 1.month.ago.end_of_month)
        affiliate_invoice = affiliate.affiliate_invoices.first_or_create(month: month, year: year)
        s3_pdf = AffiliateInvoiceService.new.create_pdf(month, year, affiliate, sales_data, affiliate_invoice)
        s3_csv = AffiliateInvoiceService.new.create_csv(month, year, affiliate)
        affiliate_invoice.update(name: affiliate_invoice.generate_affiliate_invoice_name ,sales: sales_data[:sales], cost: sales_data[:cost], profit_with_cost: sales_data[:profit_with_cost],
                                profit_without_cost: sales_data[:profit_without_cost], tirty_percent_profit_with_cost: sales_data[:profit_with_cost] * 0.3, pdf_url: s3_pdf.try(:public_url),
                                csv_url: s3_csv.try(:public_url))
      end
      AffiliateInvoiceService.new.upload_zip(month, year, manager)
    end
  end

end
