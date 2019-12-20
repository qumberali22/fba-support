class SubscriptionPlansManagementService
  def initialize(user, plan_type = "FBA monthly plan")
    puts "INIT"
  end

  def generate_subscription
    puts "Haw Haye"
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
      byebug
      plan = Stripe::Plan.create({
        amount: amount,
        currency: 'usd',
        interval: 'month',
        product: {name: 'FBA monthly plan'},
      })
    end
  end
end
