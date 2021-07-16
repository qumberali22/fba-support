class SyncInventoryHistoriesForAllUsers
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform()
    User.joins(:qb_subscriptions).where(mws_key_valid: true).each do |user|
      SyncInventoryHistory.perform_async(user.id)
    end
  end
end
