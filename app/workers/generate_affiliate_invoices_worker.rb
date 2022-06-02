class GenerateAffiliateInvoicesWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default
  def perform(months_ago, user_id = nil, invoice_type = "Amazon")
    date = [months_ago, 1].max.month.ago
    month = I18n.l(date, format: "%B")
    year = I18n.l(date, format: "%Y")

    user = User.find_by(id: user_id)

    if invoice_type == "Amazon"
      generate_amazon_invocies(date, month, year, user)
    else
      GenerateWalmartAffiliateInvoicesWorker.new.perform(months_ago, user)
    end

    UserMailer.affiliate_invoices_generated(month, invoice_type, user).deliver_now unless user.blank?
  end

  def generate_amazon_invocies(date, month, year, user)
    affiliate_managers = if user && !user.is_owner?
                           User.affiliate_managers.where(id: user.id).includes(:affiliates)
                         else
                           User.affiliate_managers.includes(:affiliates)
                         end

    affiliate_managers.each do |manager|
      affiliates = manager.affiliates
      affiliates = manager.mws_key_valid? ? affiliates.to_a << manager : affiliates
      affiliates.each do |affiliate|
        puts affiliate.id
        pallet_charges = PreparationCharge.where(charge_type: 'Pallets').joins(shipment_invoice: {inbound_shipment: :user}).where('users.id = ? AND shipment_invoices.approval_date between ? AND ?', affiliate.id, date.beginning_of_month, date.end_of_month).sum("preparation_charges.units * preparation_charges.unit_price")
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
                                 tirty_percent_profit_with_cost: final_sales_price_profit.to_f * (affiliate.profit_percentage * 0.01),
                                 tirty_percent_profit_with_cost_by_fbm: sales_data[:profit_with_cost_fulfilled_by_merchant].to_f * (affiliate.profit_percentage * 0.01),
                                 tirty_percent_profit_with_cost_by_fma: final_sales_price_profit_fulfilled_by_amazon.to_f * (affiliate.profit_percentage * 0.01),
                                 pdf_url: s3_pdf.try(:public_url),
                                 csv_url: s3_csv.try(:public_url))
      end
      AffiliateInvoiceService.new.upload_zip(month, year, manager)
    end
  end
end
