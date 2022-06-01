class ChargeSubscription
  include ::ChargesHelper

  def generate_workers
    User.joins(:qb_subscriptions).where.not(users: { trial_start_at: nil }).distinct.each do |user|
      begin
        qb_creds, c_name = user.qb_credentials
        next unless qb_creds&.source_id.present?
        next if user.qb_subscription && ((user.trial_start_at + 30.days) > DateTime.now) && user.trial_subscription_id == user.qb_subscription.id
        next if user.cancelled_qb_subscription && ((user.trial_start_at + 30.days) > DateTime.now) && user.trial_subscription_id == user.cancelled_qb_subscription.id
        next if user.cancelled_qb_subscription && user.cancelled_qb_subscription.end_date > DateTime.now
        next if (user.qb_subscription && user.qb_subscription.last_charged_at.present?) && (user.qb_subscription.last_charged_at > 30.days.ago)

        subscription = pick_subscription(user)
        next unless subscription

        invoice_from = subscription.last_charged_at
        plan = subscription.qb_plan
        sales_stats = user.sales_data(Time.now - 1.month, Time.now)
        amount = sales_stats[:sales_cost].to_f > 100_000 ? plan.amount + 200 : plan.amount
        charge = charge_from_qb(amount, user, subscription, plan)
        # user.update_columns(valid_subscription: false) if (amount > 0.0) && (charge[:code] != 200) && ((subscription.last_charged_at && (Date.today - subscription.last_charged_at.to_date).to_i > 31 ) || subscription.charge_status == 'DECLINED')
        generate_subscription_invoice(user, charge, invoice_from, subscription) if amount > 0.0
      rescue Exception => e
        UserMailer.qb_subscription_charge_failed_notifier(e.message, subscription).deliver_now
        if subscription.last_charged_at.blank? && ((Date.today - subscription.created_at.to_date).to_i > 31) && amount > 0
          user.update_columns(valid_subscription: false)
        end
      end
    end
  end

  def generate_subscription_invoice(user, charge, invoice_from, subscription)
    invoice_from = (invoice_from || subscription.created_at)
    invoice_from = charge[:result]['amount'] == 'CAPTURED' ? subscription.last_charged_at : invoice_from + 30.days
    invoice_to = invoice_from + 30.days
    invoice = user.subscription_invoices.where(invoice_from: invoice_from, invoice_to: invoice_to).first_or_create
    invoice.update_information_by_qb(subscription, charge)
  end

  def pick_subscription(user)
    acitve_subscription     = user.qb_subscription
    cancelled_subscription  = user.cancelled_qb_subscription
    stand_by_subscription   = user.stand_by_qb_subscription

    if acitve_subscription && stand_by_subscription
      acitve_subscription.destroy
      stand_by_subscription.update(status: 'active')
      stand_by_subscription.reload
    elsif cancelled_subscription && stand_by_subscription
      cancelled_subscription.destroy
      stand_by_subscription.update(status: 'active')
      stand_by_subscription
    elsif stand_by_subscription
      stand_by_subscription.update(status: 'active')
      stand_by_subscription.reload
    elsif acitve_subscription
      acitve_subscription
    elsif cancelled_subscription
      cancelled_subscription.destroy
      nil
    end
  end

  def charge_from_qb(amount, user, subscription, plan)
    user.update(valid_subscription: true)
    # return { result: { 'status' => 'CAPTURED' }, message: 'plan amount is 0.0', code: 200 } if amount.zero? || plan.id == 1
    { result: { 'status' => 'CAPTURED' }, message: 'Payment Stopped for now', code: 200 }
    # qb_creds, c_name = user.qb_credentials()
    # payloads = {
    #   amount: amount,
    #   currency: 'USD',
    #   context: {
    #     mobile: 'false',
    #     isEcommerce: 'true'
    #   },
    #   description: "#{user.full_name}, Plan: #{plan.name}",
    #   cardOnFile: qb_creds&.source_id
    # }

    # url = get_qb_payments_url('/quickbooks/v4/payments/charges')
    # charge = send_request(url, 'post', payloads, {}, c_name, user)
    # subscription.update(qb_charge_id: charge[:result]['id'], charge_status: charge[:result]['status'])
    # if charge[:result]['status'] == 'CAPTURED'
    #   subscription.update(last_charged_at: DateTime.now)
    #   user.update_columns(valid_subscription: true)
    # else
    #   charge[:code] = 422
    #   charge[:message] = 'Charge Failed!'
    # end
    # charge
  end
end
