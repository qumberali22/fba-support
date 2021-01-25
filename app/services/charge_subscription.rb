class ChargeSubscription
  include ::ChargesHelper

  def generate_workers
    User.joins(:qb_subscription).distinct.each do |user|
      subscription = user.qb_subscription
      last_charged_at = subscription.last_charged_at
      plan = subscription.qb_plan
      next if ((user.trial_start_at + 30.days) > DateTime.now) && user.trial_subscription_id == subscription.id
      charge_from_qb(plan, user, subscription) if (last_charged_at.nil?) || (last_charged_at < 30.days.ago)
    end
  end

  def charge_from_qb(plan, user, subscription)
    payloads = {
      amount: plan.amount,
      currency: "USD",
      context: {
        mobile: "false",
        isEcommerce: "true"
      },
      description: "#{user.full_name}, Plan #{plan.name}",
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
