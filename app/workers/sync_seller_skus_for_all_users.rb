class SyncSellerSkusForAllUsers
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform()
    users = User.joins(:qb_subscriptions).where(mws_key_valid: true)
    users.each do |user|
      SyncLatestInventory.perform_async(user.id)
    end
  end

end
