#Note: Ask Steven how old invoices shoud have to be charged
namespace :pay_invoices do

  desc "Pay approved invoices of shipment."
  task shipment_invoices: :environment do
    invoices = ShipmentInvoice.where('created_at > ? AND paid_date IS NULL AND approval_date < ?', "2020-10-01 00:00:00".to_datetime, Date.current - 4.days).includes(:inbound_shipment)

    invoices.each do |invoice|
      amount = invoice.total
      user = invoice.inbound_shipment.user
      (invoice.update(paid_date: Time.current);next) if amount < 0.5
      begin
        (UserMailer.shipment_invoice_failed(user, "Please add credit card so that we can charge you for invoice of shipment", invoice.inbound_shipment.shipment_id).deliver_now;next) unless user.stripe_id.present?
        charge = Stripe::Charge.create(customer: user.stripe_id, amount: (amount * 100).to_i, currency: "usd", description: "Invoice Payment")
        next unless (charge && charge['status'] == "succeeded")
        invoice.update(paid_date: Time.current)
        UserMailer.invoice_charged(user, amount, invoice.inbound_shipment.shipment_id).deliver_now
      rescue => e
        UserMailer.send_invalid_card_notification(user).deliver_now
      end
    end

  end

end
