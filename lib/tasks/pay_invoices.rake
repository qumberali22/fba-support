namespace :pay_invoices do

  desc "Pay approved invoices of shipment."
  task shipment_invoices: :environment do
    invoices = ShipmentInvoice.where('paid_date IS NULL AND approval_date < ?', Date.current - 4.days).includes(:inbound_shipment)
    invoices_hash = []
    invoices.each do |invoice|
      amount = invoice.chargeable_total.presence || invoice.total
      user = invoice.inbound_shipment.user
      (invoice.update(paid_date: Time.current);next) if amount < 0.5
      begin
        unless user.stripe_id.present?
          UserMailer.shipment_invoice_failed(user, "Please add credit card so that we can charge you for invoice of shipment", invoice.inbound_shipment.shipment_id).deliver_now
          invoices_hash << { status: false, message: "No credit card.", amount: amount.round(2), shipment_id: invoice.inbound_shipment.shipment_id, invoice_name: invoice.name, user: user }
          next
        end
        charge = Stripe::Charge.create(customer: user.stripe_id,
                                       amount: (amount * 100).to_i,
                                       currency: "usd",
                                       description: "Shipment Invoice Payment #{invoice.id} #{invoice.name}",
                                       metadata: {
                                         type: "ShipmentInvoice",
                                         id: invoice.id,
                                         total: invoice.total,
                                         name: invoice.name
                                       })
        next unless (charge && charge.status == "succeeded")
        invoice.update(paid_date: Time.current, stripe_charge_id: charge.id)
        UserMailer.invoice_charged(user, amount, invoice.inbound_shipment.shipment_id, invoice.name).deliver_now
        invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2), shipment_id: invoice.inbound_shipment.shipment_id, invoice_name: invoice.name, user: user}
      rescue => e
        invoices_hash << { status: false, message: "Payment Failed. Reason: #{e.message}", amount: amount.round(2), shipment_id: invoice.inbound_shipment.shipment_id, invoice_name: invoice.name, user: user }
        UserMailer.send_invalid_card_notification(user).deliver_now
      end
    end
    return if invoices_hash.blank?
    success_charge = invoices_hash.select{|h| h[:status] == true}
    failed_charge = invoices_hash.select{|h| h[:status] == false}
    UserMailer.shipment_invoices_charg_stats(success_charge, failed_charge).deliver_now
  end

end
