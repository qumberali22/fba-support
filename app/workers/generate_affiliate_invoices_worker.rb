class GenerateAffiliateInvoicesWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :file_uploads
  def perform(months_ago)
    date = [months_ago, 1].max.month.ago
    month = I18n.l(date, format: "%B")
    year = I18n.l(date, format: "%Y")
    User.affiliate_managers.includes(:affiliates).each do |manager|
      manager.affiliates.each do |affiliate|
        sales_data = affiliate.sales_data(date.beginning_of_month, date.end_of_month)
        affiliate_invoice = affiliate.affiliate_invoices.find_or_create_by(month: month, year: year)
        s3_pdf = AffiliateInvoiceService.new.create_pdf(month, year, affiliate, sales_data, affiliate_invoice)
        s3_csv = AffiliateInvoiceService.new.create_csv(date, month, year, affiliate)
        affiliate_invoice.update(name: affiliate_invoice.generate_affiliate_invoice_name, sales: sales_data[:sales_unit], cost: sales_data[:cost], profit_with_cost: sales_data[:profit_with_cost],
                                tirty_percent_profit_with_cost: sales_data[:profit_with_cost] * 0.3, pdf_url: s3_pdf.try(:public_url), csv_url: s3_csv.try(:public_url), updated_at: Time.now)
      end
      AffiliateInvoiceService.new.upload_zip(month, year, manager)
    end
    UserMailer.affiliate_invoices_generated(month).deliver_now
  end
end