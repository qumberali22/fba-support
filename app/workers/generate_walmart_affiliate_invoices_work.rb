
class GenerateWalmartAffiliateInvoicesWork
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform(months_ago)
    User.where.not(affiliate_manager_id: nil).each do |affiliate|
      date = [months_ago, 1].max.month.ago
      month = I18n.l(date, format: "%B")
      year = I18n.l(date, format: "%Y")

      payload = {
        email: affiliate.email,
        startDate: date.beginning_of_month.beginning_of_day,
        endDate: date.end_of_month.end_of_day
      }
      response = HTTParty.post("#{ENV['AO_API_URL']}/unauthorized/combined-data", body: payload.to_json, headers: { 'Content-Type' => 'application/json', })
      if response.parsed_response["success"]
        sales_data = response.parsed_response["data"]["combinedData"]
        sales_data = {
          "total_sales": 865,
          "total_sale_costs": 830.9800000000001,
          "total_amazon_fees": 1.5,
          "total_units_sold": 42,
          "total_gross_profit": 353.8500000000001,
          "total_net_profit": 352.3500000000001
        }
        affiliate_invoice = affiliate.affiliate_invoices.find_or_create_by(month: month, year: year, invoice_type: "Amazon")
        s3_pdf = AffiliateInvoiceService.new.create_pdf(month, year, affiliate, sales_data, affiliate_invoice, "Walmart")
      end
    end
  end

end
