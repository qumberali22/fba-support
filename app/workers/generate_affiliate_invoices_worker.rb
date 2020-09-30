class GenerateAffiliateInvoicesWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default
  def perform(months_ago)
    date = [months_ago, 1].max.month.ago
    month = I18n.l(date, format: "%B")
    year = I18n.l(date, format: "%Y")
    User.affiliate_managers.includes(:affiliates).each do |manager|
      manager.affiliates.each do |affiliate|
        pallet_charges = PreparationCharge.where(charge_type: "Pallets").joins(shipment_invoice: {inbound_shipment: :user}).where('users.id = ? AND shipment_invoices.approval_date between ? AND ?', affiliate.id, date.beginning_of_month, date.end_of_month).sum("preparation_charges.units * preparation_charges.unit_price")
        shipping_handling_charges = ShipmentInvoice.joins(inbound_shipment: :user).where('users.id = ? AND shipment_invoices.approval_date between ? AND ?', affiliate.id, date.beginning_of_month, date.end_of_month).sum(:shipping_handling_fee)
        sales_data = affiliate.sales_data(date.beginning_of_month, date.end_of_month)
        affiliate_invoice = affiliate.affiliate_invoices.find_or_create_by(month: month, year: year)
        s3_pdf = AffiliateInvoiceService.new.create_pdf(month, year, affiliate, sales_data, affiliate_invoice, pallet_charges + shipping_handling_charges)
        s3_csv = AffiliateInvoiceService.new.create_csv(date, month, year, affiliate)
        final_sales_price_profit = sales_data[:profit_with_cost] - (pallet_charges + shipping_handling_charges)
        affiliate_invoice.update(name: affiliate_invoice.generate_affiliate_invoice_name, sales: sales_data[:sales_unit], cost: sales_data[:cost], profit_with_cost: final_sales_price_profit,
                                tirty_percent_profit_with_cost: final_sales_price_profit * 0.3, pdf_url: s3_pdf.try(:public_url), csv_url: s3_csv.try(:public_url), updated_at: Time.now)
      end
      AffiliateInvoiceService.new.upload_zip(month, year, manager)
    end
    UserMailer.affiliate_invoices_generated(month).deliver_now
  end
end
