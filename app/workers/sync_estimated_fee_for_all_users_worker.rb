class SyncEstimatedFeeForAllUsersWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :mws

  def perform()
    User.joins(:qb_subscriptions).where(mws_key_valid: true).each do |user|
      SyncEstimatedFeeForUserWorker.perform_async(user.id)
    end
  end

end



