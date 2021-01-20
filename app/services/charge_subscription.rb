class ChargeSubscription
  include ::ChargesHelper

  def generate_workers
    User.joins(:qb_subscription).distinct.each do |user|
      subscription = user.qb_subscription
      last_charged_at = subscription.last_charged_at
      plan = subscription.qb_plan
      next if (plan.name == "Basic") || (last_charged_at > 29.days.ago)
      if (last_charged_at.nil?) || (last_charged_at < 29.days)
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
        send_request(url, 'post', payloads)
      end

    end
  end

end
