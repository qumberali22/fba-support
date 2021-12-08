class ChargeInvoiceService
  include ::ChargesHelper

  def charge_storage_invoices
    invoices_hash = []
    public_warehouse_ids = User.where.not(role_id: Role.where(name: "Worker").pluck(:id)).where(company_id: Company.where(id: Address.where(owner_address: true).pluck(:addressable_id)) ).pluck(:id)
    invoiced_user_ids = StorageInvoice.where(warehouse_id: public_warehouse_ids).where("paid_at IS NULL AND payment_requested_at IS NULL AND status = ?", 'Closed').pluck(:user_id)
    users = User.where(id: invoiced_user_ids)
    users.each do |user|
      invoices = user.storage_invoices.where("paid_at IS NULL AND payment_requested_at IS NULL AND status = ?", 'Closed')
      qb_creds, c_name = (user.with_new_qb_account) ? [user.logistics, "logistics"] : [user.dd_llc, "dd_llc"]
      unless qb_creds&.source_id.present?
        invoices_hash += no_credit_cart_notification(invoices, user)
        next
      end
      success_charge, failed_charge, requested_charge = [], [], []
      invoices.each_with_index do |invoice, index|
        amount = invoice.total
        (invoice.update(paid_at: Time.current);next) if amount < 0.5
        begin
          if qb_creds&.source_type == "card"
            payloads = {
              amount: amount,
              currency: "USD",
              context: {
                mobile: "false",
                isEcommerce: "true"
              },
              description: "Storage Invoice Payment #{invoice.id} #{invoice.name}",
              cardOnFile: qb_creds&.source_id
            }
            url = get_qb_payments_url("/quickbooks/v4/payments/charges")
          else
            payloads = {
              description: "Storage Invoice Payment #{invoice.id} #{invoice.name}",
              paymentMode: "WEB",
              amount: amount,
              bankAccountOnFile: qb_creds&.source_id
            }
            url = get_qb_payments_url("/quickbooks/v4/payments/echecks")
          end
          charge = send_request(url, 'post', payloads, {}, c_name, user)

          if charge[:result]["status"] == "CAPTURED"
            invoice.update(paid_at: Time.current, qb_charge_id: charge[:result]["id"],
                           default_source_bank: charge[:result]["card"].present? ? false : true, source_last_four: charge[:result]["card"]["number"]&.split("x").last)
            success_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
            invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2),  invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
          elsif charge[:result]["status"] == "PENDING"
            invoice.update(payment_requested_at: Time.current, qb_charge_id: charge[:result]["id"],
                           default_source_bank: charge[:result]["card"].present? ? false : true, source_last_four: charge[:result]["card"]["number"]&.split("x").last)
            requested_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
            invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2),  invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
          else
            invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2),  invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
            failed_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
          end
        rescue => e
          invoice.update(declined: true)
          invoices_hash << { status: false, message: "Payment Failed. Reason: #{e.message}", amount: amount.round(2), invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
          failed_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
        end
      end
      notify_user(user, success_charge, failed_charge, requested_charge, 'storage')
    end
    # send_stats_to_admin(invoices_hash, 'Storage')
  end

  def charge_removal_invoices
    invoices_hash = []
    users = User.includes(:removal_invoices).where("removal_invoices.paid_at IS NULL AND removal_invoices.status = ? AND removal_invoices.payment_requested_at IS NULL", 'Closed').references(:removal_invoices).distinct
    users.each do |user|
      invoices = user.removal_invoices.where("paid_at IS NULL AND status = ? AND payment_requested_at IS NULL", 'Closed')
      qb_creds, c_name = (user.with_new_qb_account) ? [user.logistics, "logistics"] : [user.dd_llc, "dd_llc"]
      unless qb_creds&.source_id.present?
        invoices_hash += no_credit_cart_notification(invoices, user)
        next
      end
      success_charge, failed_charge, requested_charge = [], [], []
      invoices.each_with_index do |invoice,index|
        amount = invoice.total
        (invoice.update(paid_at: Time.current);next) if amount < 0.5
        begin
          if qb_creds&.source_type == "card"
            payloads = {
              amount: amount,
              currency: "USD",
              context: {
                mobile: "false",
                isEcommerce: "true"
              },
              description: "Removal Invoice Payment #{invoice.id} #{invoice.name}",
              cardOnFile: qb_creds&.source_id
            }
            url = get_qb_payments_url("/quickbooks/v4/payments/charges")
          else
            payloads = {
              description: "Removal Invoice Payment #{invoice.id} #{invoice.name}",
              paymentMode: "WEB",
              amount: amount,
              bankAccountOnFile: qb_creds&.source_id
            }
            url = get_qb_payments_url("/quickbooks/v4/payments/echecks")
          end
          charge = send_request(url, 'post', payloads, {}, c_name, user)

          if charge[:result]["status"] == "CAPTURED"
            invoice.update(paid_at: Time.current, qb_charge_id: charge[:result]["id"],
                           default_source_bank: charge[:result]["card"].present? ? false : true, source_last_four: charge[:result]["card"]["number"]&.split("x").last)
            success_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
            invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2),  invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
          elsif charge[:result]["status"] == "PENDING"
            invoice.update(payment_requested_at: Time.current, qb_charge_id: charge[:result]["id"],
                           default_source_bank: charge[:result]["card"].present? ? false : true, source_last_four: charge[:result]["card"]["number"]&.split("x").last)
            requested_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
            invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2),  invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
          else
            invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2),  invoice_name: invoice.name, month: invoice.month, year: invoice.year, user: user }
            failed_charge << { amount: amount, month: invoice.month, year: invoice.year, invoice_name: invoice.name }
          end
        rescue => e
          invoice.update(declined: true)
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
    UserMailer.send_invalid_card_notification(user).deliver_now unless failed_charge.blank?
  end

  def send_stats_to_admin(invoices_hash, invoice_type)
    success_charge = invoices_hash.select{|h| h[:status] == true}
    failed_charge = invoices_hash.select{|h| h[:status] == false}
    UserMailer.invoices_charge_stats(success_charge, failed_charge, invoice_type).deliver_now
  end

end
