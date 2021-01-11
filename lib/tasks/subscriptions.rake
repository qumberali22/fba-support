namespace :subscriptions do
  desc "Pause Subscription for Users"
  task pause_subscription: :environment do
    User.where.not(stripe_subscription_id: nil) do |user|
      Stripe::Subscription.update(
        user.stripe_subscription_id,
        {
          pause_collection: {
            behavior: 'keep_as_draft',
          },
        }
      )
    end
  end
end
