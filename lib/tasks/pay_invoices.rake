namespace :pay_invoices do

  desc "Charge approved shipment invoices"
    task shipment_invoices: :environment do
    users = User.joins(inbound_shipments: :shipment_invoice).where('shipment_invoices.paid_date IS NULL AND shipment_invoices.payment_requested_at IS NULL AND shipment_invoices.approval_date < ?', Date.current - 5.days).distinct
    invoices_hash = []
    users.each do |user|
      invoices = ShipmentInvoice.where('paid_date IS NULL AND payment_requested_at IS NULL AND approval_date < ?', Date.current - 5.days).joins(:inbound_shipment).where('inbound_shipments.user_id = ?', user.id)
      unless user.stripe_id.present?
        invoices_hash += no_credit_cart_notification(invoices, user)
        next
      end
      success_paid, failed_paid, requested_invoices = [], [], []
      invoices.each do |invoice|
        amount = invoice.total
        (invoice.update(paid_date: Time.current);next) if amount < 0.5

         begin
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
          if charge.status == "succeeded"
            invoice.update(paid_date: Time.current, stripe_charge_id: charge.id,
                           default_source_bank: charge.source.object == "bank_account", source_last_four: charge.source.last4)
            success_paid << {amount: amount, shipment_id:  invoice.inbound_shipment.shipment_id, invoice_name: invoice.name}
            invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2), shipment_id: invoice.inbound_shipment.shipment_id, invoice_name: invoice.name, user: user}
          elsif charge.status == "pending"
            invoice.update(payment_requested_at: Time.current, stripe_charge_id: charge.id,
                           default_source_bank: charge.source.object == "bank_account", source_last_four: charge.source.last4)
            requested_invoices << {amount: amount, shipment_id:  invoice.inbound_shipment.shipment_id, invoice_name: invoice.name}
            invoices_hash << { status: true, message: "Invoice Charged requsted.", amount: amount.round(2), shipment_id: invoice.inbound_shipment.shipment_id, invoice_name: invoice.name, user: user}
          else
            invoices_hash << { status: false, message: "Payment Failed.", amount: amount.round(2), shipment_id: invoice.inbound_shipment.shipment_id, invoice_name: invoice.name, user: user }
            failed_paid << {amount: amount, shipment_id:  invoice.inbound_shipment.shipment_id, invoice_name: invoice.name}
          end
        rescue => e
          invoices_hash << { status: false, message: "Payment Failed. Reason: #{e.message}", amount: amount.round(2), shipment_id: invoice.inbound_shipment.shipment_id, invoice_name: invoice.name, user: user }
          failed_paid << {amount: amount, shipment_id:  invoice.inbound_shipment.shipment_id, invoice_name: invoice.name}
        end
      end
      UserMailer.invoice_charged(user, success_paid).deliver_now unless success_paid.blank?
      UserMailer.invoice_requested(user, requested_invoices).deliver_now unless requested_invoices.blank?
      UserMailer.send_invalid_card_notification(user).deliver_now unless failed_paid.blank?
    end
    send_stats_to_admin(invoices_hash)
  end

  desc "Charge closed(approved) Storage/Removal invoices."
  task storage_and_removal_invoices: :environment do
    ChargeInvoiceService.new.charge_storage_invoices
    ChargeInvoiceService.new.charge_removal_invoices
  end

  def no_credit_cart_notification(invoices, user)
    invoices_hash, shipment_ids = [], []
    invoices.each do |invoice|
      invoices_hash << { status: false, message: "No credit card.", amount: invoice.total.round(2), shipment_id: invoice.inbound_shipment.shipment_id, invoice_name: invoice.name, user: user }
      shipment_ids << invoice.inbound_shipment.shipment_id
    end
    UserMailer.shipment_invoice_failed(user, "Please add credit card so that we can charge you for invoice of shipment", shipment_ids).deliver_now
    invoices_hash
  end

  def send_stats_to_admin(invoices_hash)
    success_charge = invoices_hash.select{|h| h[:status] == true}
    failed_charge = invoices_hash.select{|h| h[:status] == false}
    units_processed = units_processed_stats(Date.yesterday, Date.yesterday)
    UserMailer.shipment_invoices_charge_stats(success_charge, failed_charge, ShipmentInvoice.where(approval_date: nil), units_processed).deliver_now
  end

  def units_processed_stats(start_date = Date.yesterday, end_date = Date.yesterday)
    work_orders = OutboundShipment.where('outbound_shipments.created_at > ? AND outbound_shipments.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(:vendoritem)
    received_quantity_in_units = work_orders.map(&:received_quantity_in_units).sum
    received_quantity_in_packs = work_orders.map(&:received_quantity).sum
    charged_prep_fee = ShipmentInvoice.where(paid_date: start_date.beginning_of_day..end_date.end_of_day).map(&:prep_total).sum.round(2)
    approved_prep_fee = ShipmentInvoice.where(approval_date: start_date.beginning_of_day..end_date.end_of_day).map(&:prep_total).sum.round(2)
    added_prep_fee = ShipmentInvoice.where(created_at: start_date.beginning_of_day..end_date.end_of_day).map(&:prep_total).sum.round(2)
    shipped_items = InboundShipmentItem.where('inbound_shipment_items.created_at > ? AND inbound_shipment_items.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(:outbound_shipments)
    shipped_quantity_in_units = shipped_items.map{|item| item.quantity_shipped * [item.outbound_shipments.last&.vendoritem&.packcount.to_i, 1].max }.sum
    shipped_quantity_in_packs = shipped_items.sum(:quantity_shipped)
    {
      received_quantity_in_units: received_quantity_in_units,
      received_quantity_in_packs: received_quantity_in_packs,
      shipped_quantity_in_units: shipped_quantity_in_units,
      shipped_quantity_in_packs: shipped_quantity_in_packs,
      charged_prep_fee: charged_prep_fee,
      approved_prep_fee: approved_prep_fee,
      added_prep_fee: added_prep_fee,
    }
  end

end
