class ChargeSubscription
  include ::ChargesHelper

  def generate_workers
    User.joins(:qb_subscriptions).where.not(users: {trial_start_at: nil}).distinct.each do |user|
      begin
        next unless user.valid_subscription
        next unless user.default_qb_source_id.present?
        next if user.qb_subscription && ((user.trial_start_at + 30.days) > DateTime.now) && user.trial_subscription_id == user.qb_subscription.id
        next if user.cancelled_qb_subscription && ((user.trial_start_at + 30.days) > DateTime.now) && user.trial_subscription_id == user.cancelled_qb_subscription.id
        next if (user.qb_subscription && user.qb_subscription.last_charged_at.present?) && (user.qb_subscription.last_charged_at > 30.days.ago)

        subscription = pick_subscription(user)
        invoice_from = subscription.last_charged_at
        next unless subscription
        plan = subscription.qb_plan
        sales_stats = user.sales_data(Time.now - 1.month, Time.now)
        amount = (sales_stats[:sales_cost].to_f > 100000) ? plan.amount + 200 : plan.amount
        charge = charge_from_qb(amount, user, subscription, plan)
        user.update_columns(valid_subscription: false) if (charge[:code] != 200) && ((subscription.last_charged_at && (Date.today - subscription.last_charged_at.to_date).to_i > 31 ) || subscription.charge_status == "DECLINED")
        generate_subscription_invoice(user, charge, invoice_from, subscription) if amount > 0.0
      rescue Exception => e
        UserMailer.qb_subscription_charge_failed_notifier(e.message, subscription).deliver_now
      end
    end
  end

  def generate_subscription_invoice(user, charge, invoice_from, subscription)
    invoice_from = invoice_from || subscription.created_at
    invoice_to = (charge[:result]["amount"] == "CAPTURED") ? subscription.last_charged_at : invoice_from + 30.days
    invoice = user.subscription_invoices.where(invoice_from: invoice_from, invoice_to: invoice_to).first_or_create
    invoice.update_information_by_qb(subscription, charge)
  end

  def pick_subscription(user)
    acitve_subscription     = user.qb_subscription
    cancelled_subscription  = user.cancelled_qb_subscription
    stand_by_subscription   = user.stand_by_qb_subscription

    if acitve_subscription && stand_by_subscription
      acitve_subscription.destroy
      stand_by_subscription.update(status: "active")
      stand_by_subscription.reload
    elsif cancelled_subscription && stand_by_subscription
      cancelled_subscription.destroy
      stand_by_subscription.update(status: "active")
      stand_by_subscription
    elsif stand_by_subscription
      stand_by_subscription.update(status: "active")
      stand_by_subscription.reload
    elsif acitve_subscription
      acitve_subscription
    elsif cancelled_subscription
      cancelled_subscription.destroy
      nil
    end
  end

  def charge_from_qb(amount, user, subscription, plan)
    return {result: {}, message: "plan amount is 0.0", code: 200} if amount == 0.0
    payloads = {
      amount: amount,
      currency: "USD",
      context: {
        mobile: "false",
        isEcommerce: "true"
      },
      description: "#{user.full_name}, Plan: #{plan.name}",
      cardOnFile: user.default_qb_source_id
    }

    url = get_qb_payments_url("/quickbooks/v4/payments/charges")
    charge = send_request(url, 'post', payloads)
    subscription.update(qb_charge_id: charge[:result]["id"], charge_status: charge[:result]["status"])
    if charge[:result]["status"] == "CAPTURED"
      subscription.update(last_charged_at: DateTime.now)
    else
      charge[:code] = 422
      charge[:message] = "Charge Failed!"
    end
    charge
  end

  def refund_from_qb(subscription)
    refund_amount = calculacte_bill(subscription)
    return {result: {} , message: "Amount is less than 0!", code: 200} if (refund_amount == 0.0) || subscription.qb_charge_id.blank?
    payloads = {
      amount: refund_amount,
      description: "Subscription: #{subscription.qb_plan.name}"
    }
    url = get_qb_payments_url("/quickbooks/v4/payments/charges/#{subscription.qb_charge_id}/refunds")
    send_request(url, 'post', payloads)
  end
end
