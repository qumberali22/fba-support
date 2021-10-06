
class GenerateWalmartAffiliateInvoicesWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform(months_ago, user_id = nil)
    date = [months_ago, 1].max.month.ago
    month = I18n.l(date, format: "%B")
    year = I18n.l(date, format: "%Y")

    user = User.find_by(id: user_id)
    affiliates = user && !(user&.is_owner?)? user.affiliates : User.where.not(affiliate_manager_id: nil)
    affiliates = affiliates.to_a << user if user&.mws_key_valid

    affiliates.each do |affiliate|
      payload = {
        email: affiliate.email,
        month: I18n.l(date, format: "%m"),
        year: year
      }
      response = HTTParty.post("#{ENV['AO_API_URL']}/unauthorized/combined-data", body: payload.to_json, headers: { 'Content-Type' => 'application/json', })

      if response.parsed_response["success"]
        combined_data = response.parsed_response["data"]["combinedData"]
        detailed_data = response.parsed_response["data"]["combineDatum"]
        affiliate_invoice = affiliate.affiliate_invoices.find_or_create_by(month: month, year: year, invoice_type: "Walmart")
        s3_pdf = AffiliateInvoiceService.new.create_pdf(month, year, affiliate, combined_data, affiliate_invoice, "Walmart")
        s3_csv = AffiliateInvoiceService.new.create_walmart_csv(month, year, affiliate, combined_data, detailed_data)
        affiliate_invoice.update(name: affiliate_invoice.generate_affiliate_invoice_name,
          sales: combined_data["total_units_sold"].to_i,
          sales_by_fbm: combined_data["total_units_sold"].to_i,
          cost: combined_data["total_sale_costs"].to_f,
          cost_by_fbm: combined_data["total_sale_costs"].to_f,
          profit_with_cost: combined_data["total_net_profit"].to_f,
          profit_with_cost_by_fbm: combined_data["total_net_profit"].to_f,
          tirty_percent_profit_with_cost: combined_data["total_net_profit"].to_f * (affiliate.profit_percentage * 0.01),
          tirty_percent_profit_with_cost_by_fbm: combined_data["total_net_profit"].to_f * (affiliate.profit_percentage * 0.01),
          pdf_url: s3_pdf.try(:public_url),
          csv_url: s3_csv.try(:public_url))
      end
    end
  end
end
