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
    new_location_hostories = []
    in_use_location_histories = LocationHistory.where("end_time IS NULL AND MONTH(start_time) = ?", 1.month.ago.month).includes(:user, :location)
    in_use_location_histories.each do |lh|
      storage_invoice = lh.user.storage_invoices.where(month: I18n.l(Time.current, format: "%B"), year: I18n.l(Time.current, format: "%Y")).first_or_create
      storage_invoice.update(
        name: "Storage Invoice - #{lh.user.full_name} - #{storage_invoice.month}/#{storage_invoice.year}",
        status: "Open"
      )
      storage_invoice.locations << lh.location
      new_lh = lh.dup
      new_lh.start_time = Time.current.beginning_of_month
      new_location_hostories << new_lh
    end
    LocationHistory.import new_location_hostories, validate: false
    in_use_location_histories.update_all(end_time: 1.month.ago.end_of_month)
  end
end
