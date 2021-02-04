class ChargeSubscription
  include ::ChargesHelper

  def generate_workers
    User.joins(:qb_subscriptions).where.not(users: {trial_start_at: nil}).distinct.each do |user|
      next unless user.valid_subscription
      next if user.default_qb_source_id
      next if user.qb_subscription && ((user.trial_start_at + 30.days) > DateTime.now) && user.trial_subscription_id == user.qb_subscription.id
      next if user.cancelled_qb_subscription && ((user.trial_start_at + 30.days) > DateTime.now) && user.trial_subscription_id == user.cancelled_qb_subscription.id
      next if (user.qb_subscription && user.qb_subscription.last_charged_at.present?) && (user.qb_subscription.last_charged_at > 30.days.ago)
      # next if (user.qb_subscription || user.cancelled_qb_subscription) && ( (user.qb_subscription && user.qb_subscription&.end_date > DateTime.now) || (user.cancelled_qb_subscription && user.cancelled_qb_subscription&.end_date > DateTime.now) )

      subscription = pick_subscription(user)
      next unless subscription
      plan = subscription.qb_plan
      sales_stats = user.sales_data(Time.now - 1.month, Time.now)
      amount = (sales_stats[:sales_cost].to_f > 100000) ? plan.amount + 200 : plan.amount
      charge = charge_from_qb(amount, user, subscription)
      user.update_columns(valid_subscription: false) if (charge[:result]["status"] != 200) && (subscription.last_charged_at && (Date.today - subscription.last_charged_at.to_date).to_i > 31 )
    end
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

  def charge_from_qb(amount, user, subscription)
    return {result: {}, message: "plan amount is 0.0", code: 200} if amount == 0.0
    payloads = {
      amount: amount,
      currency: "USD",
      context: {
        mobile: "false",
        isEcommerce: "true"
      },
      description: "#{user.full_name}, Plan: #{subscription.qb_plan.name}",
      cardOnFile: user.default_qb_source_id
    }

    url = get_qb_payments_url("/quickbooks/v4/payments/charges")
    charge = send_request(url, 'post', payloads)

    if charge[:result]["status"] == "CAPTURED"
      subscription.update(last_charged_at: DateTime.now, qb_charge_id: charge[:result]["id"])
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
