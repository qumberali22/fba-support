namespace :generate_invoices do
  desc "Checks which invoices and shipment invoices are not created and creates them"
  task execute: :environment do
    processed_shipments = InboundShipment.where(shipment_status: %w[SHIPPED CLOSED CANCELLED IN_TRANSIT DELIVERED CHECKED_IN RECEIVING]).joins(inbound_shipment_items: {pending_po: {vendoritem: :seller_sku}}).distinct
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
  task removal_invoices: :environment do
    month = I18n.l(1.month.ago, format: "%B")
    year = I18n.l(1.month.ago, format: "%Y")
    %w[RemovalInvoice].each do |invoice|
      CloseInvoicesService.new.start(invoice, month, year)
    end
  end

  desc "Creates storage invoices for users(run at the start of month)"
  task storage_invoices: :environment do
    month = I18n.l(1.month.ago, format: "%B")
    year = I18n.l(1.month.ago, format: "%Y")
    previous_month_storage_invoices = StorageInvoice.where(month: month, year: year)
    previous_month_storage_invoices.each do |previous_invoice|
      user = previous_invoice.user
      user.locations.where(warehouse_id: previous_invoice.warehouse_id).each do |location|
        current_invoice = user.storage_invoices.where(month: I18n.l(Date.today, format: "%B"), year: I18n.l(Date.today, format: "%Y"), warehouse_id: location.warehouse_id).first_or_create
        current_invoice.storage_invoice_line_items.where(location_id: location.id, month: I18n.l(Date.today, format: "%B"), year: I18n.l(Date.today, format: "%Y") ).first_or_create
      end
      old_line_items = previous_invoice.storage_invoice_line_items.where(in_use: true)
      old_line_items.update_all(in_use: false)

      total = previous_invoice.total
      (previous_invoice.destroy; next) if total < 0
      previous_invoice.update(status: 'Closed', approval_date: Time.current)
      # UserMailer.invoice_closed(previous_invoice.user, previous_invoice, "StorageInvoice").deliver_now
    end
  end

  task :affiliate_invoices,[:month_ago] => :environment do |t, args|
    date = [args[:month_ago].to_i, 1].max.month.ago
    month = I18n.l(date, format: "%B")
    year = I18n.l(date, format: "%Y")
    User.affiliate_managers.includes(:affiliates).each do |manager|
      manager.affiliates.each do |affiliate|
        pallet_charges = PreparationCharge.where(charge_type: "Pallets").joins(shipment_invoice: {inbound_shipment: :user}).where('users.id = ? AND shipment_invoices.approval_date between ? AND ?', affiliate.id, date.beginning_of_month, date.end_of_month).sum("preparation_charges.units * preparation_charges.unit_price")
        shipping_handling_charges = ShipmentInvoice.joins(inbound_shipment: :user).where('users.id = ? AND shipment_invoices.approval_date between ? AND ?', affiliate.id, date.beginning_of_month, date.end_of_month).sum(:shipping_handling_fee)
        sales_data = affiliate.sales_data(date.beginning_of_month, date.end_of_month)
        affiliate_invoice = affiliate.affiliate_invoices.find_or_create_by(month: month, year: year, invoice_type: "Amazon")
        s3_pdf = AffiliateInvoiceService.new.create_pdf(month, year, affiliate, sales_data, affiliate_invoice, "Amazon", pallet_charges + shipping_handling_charges)
        s3_csv = AffiliateInvoiceService.new.create_csv(date, month, year, affiliate)
        final_sales_price_profit = sales_data[:profit_with_cost] - (pallet_charges + shipping_handling_charges)
        final_sales_price_profit_fulfilled_by_amazon = sales_data[:profit_with_cost_fulfilled_by_amazon] - (pallet_charges + shipping_handling_charges)
        affiliate_invoice.update(name: affiliate_invoice.generate_affiliate_invoice_name,
                                 sales: sales_data[:sales_unit],
                                 sales_by_fbm: sales_data[:sales_unit_fulfilled_by_merchant],
                                 sales_by_fba: sales_data[:sales_unit_fulfilled_by_amazon],
                                 refund_sales: sales_data[:sales_unit_refund_by_merchant] + sales_data[:sales_unit_refund_by_amazon],
                                 cost: sales_data[:cost],
                                 cost_by_fbm: sales_data[:sales_cost_fulfilled_by_merchant],
                                 cost_by_fba: sales_data[:sales_cost_fulfilled_by_amazon],
                                 refund_cost: sales_data[:sales_cost_refund_by_merchant] + sales_data[:sales_cost_refund_by_amazon],
                                 profit_with_cost: final_sales_price_profit,
                                 profit_with_cost_by_fbm: sales_data[:profit_with_cost_fulfilled_by_merchant],
                                 profit_with_cost_by_fba: final_sales_price_profit_fulfilled_by_amazon,
                                 tirty_percent_profit_with_cost: final_sales_price_profit * 0.3,
                                 tirty_percent_profit_with_cost_by_fbm: sales_data[:profit_with_cost_fulfilled_by_merchant] * 0.3,
                                 tirty_percent_profit_with_cost_by_fma: final_sales_price_profit_fulfilled_by_amazon * 0.3,
                                 pdf_url: s3_pdf.try(:public_url),
                                 csv_url: s3_csv.try(:public_url))
        end
      AffiliateInvoiceService.new.upload_zip(month, year, manager)
    end
  end

end
