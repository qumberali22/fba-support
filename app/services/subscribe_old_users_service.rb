class SubscribeOldUsersService

  def initialize()
    @users = User.joins(:qb_subscriptions).where(stripe_subscription_id: nil)
    @users = @users.where(mws_key_valid: true) if Rails.env.development?
  end

  def subscribe_users
    @users.each do |user|
      response = SubscriptionPlansManagementService.new(user).generate_subscription
      UserMailer.trial_period_start(user).deliver_now
      sleep(0.3)
    end
  end
end
