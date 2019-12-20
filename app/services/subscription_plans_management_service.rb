class SubscriptionPlansManagementService
  def initialize(user, plan_type = "FBA monthly plan")
    @user = user
    @plan_type = plan_type
  end

  def generate_subscription
    begin
      plan = SubscriptionPlansManagementService.get_plan(@plan_type)
      if @user.stripe_id.nil?
        customer = Stripe::Customer.create(email: @user.email)
        @user.update(stripe_id: customer.id)
      else
        customer = Stripe::Customer.retrieve(@user.stripe_id)
      end
      if @user.stripe_subscription_id.present?
        current_subscription = Stripe::Subscription.retrieve(@user.stripe_subscription_id)
        if current_subscription.canceled_at.present?
          @user.update(stripe_subscription_id: nil)
          current_subscription = create_subscription customer, plan
          return subscription_response(current_subscription, 200, "Subscription re-enabled!")
        else
          return subscription_response(current_subscription, 200, "A subscription has already been made on that user's card!")
        end
      else
        current_subscription = create_subscription customer, plan
        return subscription_response(current_subscription, 200, "Subscription created successfully!")
      end

    rescue => e
      return {status: 401, error: e.to_s}
    end
  end

  def remove_subscription
    begin
      subscription = Stripe::Subscription.retrieve(@user.stripe_subscription_id)
      Stripe::Subscription.delete(subscription.id)
      @user.update(stripe_subscription_id: nil)
      return {
        status: 200,
        subscription: subscription
      }
    rescue => e
      return {
        status: 401,
        error: e.to_s
      }
    end
  end

  def get_subscription
    subscription = Stripe::Subscription.retrieve(@user.stripe_subscription_id)
    subscription_response subscription, 200, "Subscription Object!"
  end

  def self.all_plans
    Stripe::Plan.list
  end

  def self.get_plan(plan_type = "FBA monthly plan")
    plans = all_plans
    plans.select{|plan| plan.name == plan_type}.first
  end

  def self.create_plan(plan_type = "FBA monthly plan", amount = 9999)
    related_plan = get_plan(plan_type)
    if related_plan and related_plan.amount == amount
      return related_plan
    else
      plan = Stripe::Plan.create({
        amount: amount,
        currency: 'usd',
        interval: 'month',
        product: {name: plan_type},
      })
    end
  end

  def subscription_response current_subscription, status, message
    {
      status: status,
      message: message,
      subscription: current_subscription,
      start_time: DateTime.strptime(current_subscription.start_date.to_s,'%s'),
      trial_start: DateTime.strptime(current_subscription.trial_start.to_s,'%s'),
      trial_end: DateTime.strptime(current_subscription.trial_end.to_s,'%s')
    }
  end

  def create_subscription customer, plan
    current_subscription = Stripe::Subscription.create({
                      customer: customer.id,
                      items: [{plan: plan.id}],
                      trial_period_days: 30
                    })
    @user.update(stripe_subscription_id: current_subscription.id)
    current_subscription
  end
end
