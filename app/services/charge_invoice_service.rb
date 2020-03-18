class ChargeInvoiceService

  def charge_storage_invoices
    invoices_hash = []
    users = User.includes(:storage_invoices).where("storage_invoices.paid_at IS NULL AND storage_invoices.payment_requested_at IS NULL AND storage_invoices.status = ?", 'Closed').references(:storage_invoices).distinct

    users.each do |user|
      invoices = user.storage_invoices
      unless user.stripe_id.present?
        invoices_hash += no_credit_cart_notification(invoices, user)
        next
      end
      success_charge, failed_charge, requested_charge = [], [], []
      invoices.each_with_index do |invoice, index|
        amount = invoice.total
        (invoice.update(paid_at: Time.current);next) if amount < 0.5
        begin

          charge = Stripe::Charge.create(customer: user.stripe_id,
                                         amount: (amount * 100).to_i,
                                         currency: "usd",
                                         description: "Storage Invoice Payment #{invoice.id} #{invoice.name}",
                                         metadata: {
                                           type: "StorageInvoice",
                                           id: invoice.id,
                                           total: invoice.total,
                                           name: invoice.name
                                         })

          if charge.status == "succeeded"
            invoice.update(paid_at: Time.current, stripe_charge_id: charge.id,
                           default_source_bank: charge.source.object == "bank_account", source_last_four: charge.source.last4)
            success_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
            invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2),  invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
          elsif charge.status == "pending"
            invoice.update(payment_requested_at: Time.current, stripe_charge_id: charge.id,
                           default_source_bank: charge.source.object == "bank_account", source_last_four: charge.source.last4)
            requested_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
            invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2),  invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
          else
            invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2),  invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
            failed_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
          end
        rescue => e
          invoices_hash << { status: false, message: "Payment Failed. Reason: #{e.message}", amount: amount.round(2), invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
          failed_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
        end
      end
      notify_user(user, success_charge, failed_charge, requested_charge, 'storage')
    end
    send_stats_to_admin(invoices_hash, 'Storage')
  end

  def charge_removal_invoices
    invoices_hash = []
    users = User.includes(:removal_invoices).where("removal_invoices.paid_at IS NULL AND removal_invoices.status = ? AND removal_invoices.payment_requested_at IS NULL", 'Closed').references(:removal_invoices).distinct
    users.each do |user|
      invoices = user.removal_invoices
      unless user.stripe_id.present?
        invoices_hash += no_credit_cart_notification(invoices, user)
        next
      end
      success_charge, failed_charge, requested_charge = [], [], []
      invoices.each_with_index do |invoice,index|
        amount = invoice.total
        (invoice.update(paid_at: Time.current);next) if amount < 0.5
        begin
          charge = Stripe::Charge.create(customer: user.stripe_id,
                                         amount: (amount * 100).to_i,
                                         currency: "usd",
                                         description: "Removal Invoice Payment #{invoice.id} #{invoice.name}",
                                         metadata: {
                                           type: "RemovalInvoice",
                                           id: invoice.id,
                                           total: invoice.total,
                                           name: invoice.name
                                         })
          if charge.status == "succeeded"
            invoice.update(paid_at: Time.current, stripe_charge_id: charge.id,
                           default_source_bank: charge.source.object == "bank_account", source_last_four: charge.source.last4)
            success_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
            invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2),  invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
          elsif charge.status == "pending"
            invoice.update(payment_requested_at: Time.current, stripe_charge_id: charge.id,
                           default_source_bank: charge.source.object == "bank_account", source_last_four: charge.source.last4)
            requested_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
            invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2),  invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
          else
            invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2),  invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
            failed_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
          end
        rescue => e
          invoices_hash << { status: false, message: "Payment Failed. Reason: #{e.message}", amount: amount.round(2), invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
          failed_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
        end
      end

      notify_user(user, success_charge, failed_charge, requested_charge, 'removal')
    end
    send_stats_to_admin(invoices_hash, 'Removal')
  end

  def no_credit_cart_notification(invoices, user)
    invoices_hash = []
    invoices.each do |invoice|
      invoices_hash << { status: false, message: "No credit card.", amount: invoice.total.round(2), invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
    end
    UserMailer.invoice_payment_failed(user, "Please add credit card so that we can charge you for invoice.").deliver_now
    invoices_hash
  end

  def notify_user(user, success_charge, failed_charge, requested_charge, type)
    UserMailer.invoice_charged_success(user, success_charge, type).deliver_now unless success_charge.blank?
    UserMailer.send_invalid_card_notification(user).deliver_now unless failed_charge.blank?
  end

  def send_stats_to_admin(invoices_hash, invoice_type)
    success_charge = invoices_hash.select{|h| h[:status] == true}
    failed_charge = invoices_hash.select{|h| h[:status] == false}
    UserMailer.invoices_charge_stats(success_charge, failed_charge, invoice_type).deliver_now
  end

end
