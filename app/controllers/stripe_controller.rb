class StripeController < ApplicationController
  protect_from_forgery with: :null_session
  before_action :authenticate_user!, except: :webhooks
  skip_before_action :check_mws_keys

  def webhooks
    begin
      user = User.find_by(stripe_id: params["data"]["object"]["customer"])
      event = params["type"]
      if event.include?("subscription.created")
        user.update(valid_subscription: true)
      elsif event.include?("subscription.deleted")
        user.update(valid_subscription: false, stripe_subscription_id: nil)
        UserMailer.subscription_ended(user).deliver_now
      elsif event.include?("subscription.trial_will_end")
        UserMailer.trial_ending_soon(user).deliver_now
      end
    rescue => e
    end
    render json: { status: 200, message: "Webhook Successfull!" }
  end

  def manage_subscription
    response = SubscriptionPlansManagementService.new(current_user).generate_subscription
    redirect_to root_path, flash: { notice: response[:message] }
  end

  def get_subscription
    current_subscription = SubscriptionPlansManagementService.new(current_user).get_subscription
    render json: current_subscription
  end
end
