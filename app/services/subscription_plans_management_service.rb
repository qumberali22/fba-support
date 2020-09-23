class SubscriptionPlansManagementService
  def initialize(user, plan_type = "FBA monthly plan", amount = 9999)
    @user = user
    @plan_type = plan_type
    @amount = amount
  end

  def generate_subscription(re_subscribe = false)
    begin
      plan = manage_plan
      customer = manage_customer
      if @user.stripe_subscription_id.present?
        current_subscription = Stripe::Subscription.retrieve(@user.stripe_subscription_id)
        if current_subscription.canceled_at.present?
          manage_cancelled_subscription current_subscription, customer, plan, re_subscribe
        else
          return subscription_response(current_subscription, 200, "A subscription has already been made on your account!")
        end
      else
        current_subscription = create_subscription customer, plan, false
        return subscription_response(current_subscription, 200, "Subscription created successfully!")
      end
    rescue => e
      if e.to_s.include?("no attached payment source")
        @user.update(valid_subscription: false)
      elsif e.to_s.include?("No such subscription")
        @user.update(valid_subscription: false, stripe_subscription_id: nil)
      end
      return {status: 401, error: e.to_s}
    end
  end

  def remove_subscription
    begin
      return {message: "Not Subscribed", status: 401} if @user.stripe_subscription_id.nil?
      subscription = Stripe::Subscription.retrieve(@user.stripe_subscription_id)
      Stripe::Subscription.delete(subscription.id)
      @user.update(stripe_subscription_id: nil)
      return { status: 200, subscription: subscription }
    rescue => e
      return { status: 401, error: e.to_s }
    end
  end

  def cancel_subscription
    begin
      if @user.stripe_subscription_id.nil?
        @user.update(valid_subscription: false)
        return {message: "Not Subscribed", status: 401}
      end
      subscription = Stripe::Subscription.retrieve(@user.stripe_subscription_id)
      canceled_subscription = Stripe::Subscription.update(
        subscription.id,
        {
          cancel_at_period_end: true
        }
      )
      subscription_response canceled_subscription, 200, "Subscription Object!"
    rescue => e
      return { status: 401, error: e.to_s }
    end
  end

  def get_subscription
    begin
      subscription = Stripe::Subscription.retrieve(@user.stripe_subscription_id)
      subscription_response subscription, 200, "Subscription Object!"
    rescue => e
      return { status: 401, error: e.to_s }
    end
  end

  def subscription_response current_subscription, status, message
    product = Stripe::Product.retrieve(current_subscription.plan.product)
    trial_start = DateTime.strptime(current_subscription.trial_start.to_s,'%s') rescue nil
    trial_end = DateTime.strptime(current_subscription.trial_end.to_s,'%s') rescue nil
    next_charge_on = DateTime.strptime(current_subscription.current_period_end.to_s, '%s')
    cancel_date = DateTime.strptime(current_subscription.cancel_at.to_s,'%s') if current_subscription.cancel_at.present?
    cancelled ||= cancel_date < Time.now if cancel_date.present?
    {
      status: status,
      message: message,
      subscription: current_subscription,
      start_time: DateTime.strptime(current_subscription.start_date.to_s,'%s'),
      trial_start: ((Time.now < trial_end ? trial_start : nil) if trial_end.present?),
      trial_end: ((Time.now < trial_end ? trial_end : nil) if trial_end.present?),
      next_charge_on: (cancelled ? nil : next_charge_on),
      product: product,
      cancelled: (cancelled.present? ? cancelled : false),
      cancel_at: cancel_date,
      user: @user
    }
  end

  def manage_customer
    if @user.stripe_id.nil?
      customer = Stripe::Customer.create(email: @user.email)
      @user.update(stripe_id: customer.id)
    else
      customer = Stripe::Customer.retrieve(@user.stripe_id)
    end
    customer
  end

  def create_subscription customer, plan, re_subscribe = false
    coupon_code = check_coupon @user.coupon_code
    current_subscription =  Stripe::Subscription.create({
                              customer: customer.id,
                              items: [{plan: plan.id}],
                              trial_period_days: (re_subscribe ? 0 : 30),
                              coupon: coupon_code
                            })
    @user.update(stripe_subscription_id: current_subscription.id)
    current_subscription
  end

  def manage_plan
    plan = SubscriptionPlansManagementService.get_plan(@plan_type, @amount)
    plan = SubscriptionPlansManagementService.create_plan(@plan_type, @amount) if plan.nil?
    plan
  end

  def all_invoices(after = nil, per = 10)
    invoices = Stripe::Invoice.list(
                                    {customer: @user.stripe_id,
                                     limit: per,
                                     starting_after: after
                                    })
  end

  def invoice_by_id(invoice_id)
    invoice = Stripe::Invoice.retrieve(invoice_id)
  end

  def manage_cancelled_subscription current_subscription, customer, plan, re_subscribe
    if re_subscribe
      begin
        current_subscription = Stripe::Subscription.update(
          current_subscription.id,
          (resubscribe_object current_subscription, plan)
        )
      rescue => e
        if e.to_s.include?("No such subscription")
          begin
            current_subscription = create_subscription customer, plan, true
          rescue => e
            if e.to_s.include?("no attached payment source")
              @user.update(valid_subscription: false)
              return subscription_response(current_subscription, 401, "Please add a valid card to continue!")
            end
          end
        elsif e.to_s.include?("no attached payment source")
          @user.update(valid_subscription: false)
          return subscription_response(current_subscription, 401, "Please add a valid card to continue!")
        end
      end
      return subscription_response(current_subscription, 200, "Subscription re-enabled!")
    else
      return subscription_response(current_subscription, 200, "Subscription Cancelled!")
    end
  end

  def resubscribe_object current_subscription, plan
    request_hash = {
      cancel_at_period_end: false,
      items: [
        {
          id: current_subscription.items.data[0].id,
          plan: plan.id
        }
      ]
    }
    if current_subscription.trial_end.present?
      request_hash[:trial_end] = "now"
    end
    request_hash
  end

  def check_coupon coupon_code
    begin
      response = Stripe::Coupon.retrieve(coupon_code)
      coupon = response.valid ? response.id : nil
      return coupon
    rescue => e
      nil
    end
  end

  def self.generate_invoices_hash invoices
    invoices_array = []
    invoices.each do |invoice|
      next if !(invoice.billing_reason.include?("subscription"))
      invoices_array << (self.generate_invoice_data invoice)
    end
    invoices_array
  end

  def self.generate_invoice_data invoice
    line_item = invoice.lines.data.first;
    {
      id: invoice.id,
      type: invoice.billing_reason,
      created: DateTime.strptime(invoice.created.to_s,'%s'),
      start_time: DateTime.strptime(line_item.period.start.to_s,'%s'),
      end_time: DateTime.strptime(line_item.period.end.to_s,'%s'),
      description: line_item.description,
      amount_due: invoice.amount_due,
      amount_paid: invoice.amount_paid
    }
  end

  def self.manage_webhooks params
    user = User.find_by(stripe_id: params["data"]["object"]["customer"])
    event = params["type"]
    if event.include?("subscription.created")
      user.update(valid_subscription: true)
    elsif event.include?("subscription.deleted")
      user.update(valid_subscription: false)
    elsif event.include?("subscription.trial_will_end")
      cards = Stripe::Customer.list_sources(user.stripe_id) if user.stripe_id
      UserMailer.trial_ending_soon(user).deliver_now if cards.try(:data).try(:length).to_i == 0
    elsif event.include?("invoice.payment_succeeded")
      invoice = user.subscription_invoices.find_or_create_by(
        stripe_id: params["data"]["object"]["id"]
      )
      invoice.update_information(params)
      invoice_path = params["data"]["object"]["invoice_pdf"]
      invoice_from = DateTime.strptime(params["data"]["object"]["lines"]["data"][0]["period"]["start"].to_s,'%s')
      invoice_to = DateTime.strptime(params["data"]["object"]["lines"]["data"][0]["period"]["end"].to_s,'%s')
      user.update(valid_subscription: true)
    elsif event.include?("invoice.payment_failed")
      invoice = user.subscription_invoices.find_or_create_by(
        stripe_id: params["data"]["object"]["id"]
      )
      invoice.update_information(params)
      invoice_from = DateTime.strptime(params["data"]["object"]["lines"]["data"][0]["period"]["start"].to_s,'%s')
      invoice_to = DateTime.strptime(params["data"]["object"]["lines"]["data"][0]["period"]["end"].to_s,'%s')
      user.update(valid_subscription: false)
      invoice.update(skip_failure_notification: true)
    elsif event.include?("invoice.payment_action_required")
      UserMailer.payment_action_required(user).deliver_now
      invoice = user.subscription_invoices.find_or_create_by(
        stripe_id: params["data"]["object"]["id"]
      )
      invoice.update_information(params)
    elsif event.include?("customer.subscription.updated")
    elsif event.include?("upcoming")
      begin
        sales_stats = user.sales_data(Time.now - 1.month, Time.now)
        if sales_stats[:sales_cost] > 100000 || !(Rails.env.production?)
          stripe_invoice = Stripe::Invoice.upcoming(customer: user.stripe_id)
          prices = Stripe::Price.list.data
          additional_price = prices.detect{|price| price.unit_amount == 20000}
          current_subs = SubscriptionPlansManagementService.new(user).get_subscription[:subscription]
          additional_cost_added = stripe_invoice.lines.data.detect{|line_item| line_item.amount == 20000}.present?
          if stripe_invoice.blank? || additional_price.blank? || current_subs.blank?
            UserMailer.notify_devs_about_missing_data(user, stripe_invoice, additional_price).deliver_now
          elsif !(additional_cost_added)
            invoice_item = Stripe::InvoiceItem.create({
              price: additional_price.id,
              customer: user.stripe_id,
              subscription: current_subs.id
            })
            generate_mail_for_pricing("Added Additional Cost", "Additional Cost added for #{user.email}! Please verify")
            ActionMailer::Base.mail(from: UserMailer.default[:from], to: ["usama.nasir@qbatch.com", "waqas.awan@qbatch.com"], subject: "Added Additional Cost", body: "Additional Cost added for #{user.email}! Please verify").deliver_now
          else
            generate_mail_for_pricing("Additional Cost Already Added", "Additional Cost was already added for #{user.email}")
          end
        end
      rescue => e
        UserMailer.notify_devs_about_missing_data(user, e, nil).deliver_now
      end
    elsif event.include?("invoice")
      invoice = user.subscription_invoices.find_or_create_by(
        stripe_id: params["data"]["object"]["id"]
      )
      invoice.update_information(params)
    end
  end

  def retry_payment invoice_id
    begin
      invoice = Stripe::Invoice.retrieve(invoice_id)
      response = Stripe::Invoice.pay(invoice.id)
      @user.update(valid_subscription: response.paid)
      message = "Payment was #{response.paid ? 'successful' : 'unsuccesfull'}"
      {
        status: response.paid ? 200 : 401,
        message: message
      }
    rescue => e
      if e.to_s.include?("already paid")
        @user.update(valid_subscription: true)
        @user.recent_unpaid_invoice.update(
          amount_paid: invoice.amount_paid,
          amount_due: invoice.amount_due
        )
        {
          status: 200,
          message: "Invoice Paid"
        }
      else
        @user.update(valid_subscription: false)
        {
          status: 401,
          message: e.to_s
        }
      end
    end
  end

  def self.all_plans
    Stripe::Plan.list
  end

  def update_subscription(product_id)
    begin
      subscription = @user.current_subscription[:subscription]
      Stripe::Subscription.update(
        subscription.id,
        {
          cancel_at_period_end: false,
          proration_behavior: 'create_prorations',
          items: [
            {
              id: subscription.items.data[0].id,
              price: product_id
            }
          ]
        }
      )
      {
        success: true,
        message: "Subscription Updated successfully"
      }
    rescue => e
      {
        success: false,
        message: e.message
      }
    end
  end

  def self.plans_with_products
    plans_data = []
    all_plans.data.each do |plan|
      plans_data << {
        plan_id: plan.id,
        amount: plan.amount,
        interval: plan.interval,
        product: Stripe::Product.retrieve(plan.product)
      }
    end
    plans_data
  end

  private

  def self.get_plan(plan_type = "FBA monthly plan", amount)
    plans = all_plans
    plans.data.each do |plan|
      product = Stripe::Product.retrieve(plan.product)
      if product.name == plan_type
        return plan
        break
      end
    end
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

  def self.generate_mail_for_pricing(subject, body)
    ActionMailer::Base.mail(from: UserMailer.default[:from], to: ["usama.nasir@qbatch.com", "waqas.awan@qbatch.com"], subject: "#{subject} - #{Rails.env}", body: body).deliver_now
  end


end
