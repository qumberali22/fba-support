#Note: Ask Steven how old invoices shoud have to be charged
namespace :pay_invoices do

  desc "Pay approved invoices of shipment."
  task shipment_invoices: :environment do
    invoices = ShipmentInvoice.where('paid_date IS NULL AND approval_date < ?', Date.current - 4.days).includes(:inbound_shipment)

    invoices.each do |invoice|
      amount = invoice.total
      user = invoice.inbound_shipment.user
      begin
        (UserMailer.send_invalid_card_notification(user).deliver_now;next) unless user.stripe_id.present?
        customer = Stripe::Customer.retrieve(user.stripe_id)
        (UserMailer.send_invalid_card_notification(user).deliver_now;next) unless customer.present?
        charge = Stripe::Charge.create(customer: user.stripe_id, amount: (amount * 100).to_i, currency: "usd", description: "Invoice Payment")
        invoice.update(paid_date: Time.current)
        UserMailer.invoice_charged(user, amount, invoice.inbound_shipment.shipment_id).deliver_now
      rescue => e
        UserMailer.send_invalid_card_notification(user).deliver_now
      end
    end

  end

end
