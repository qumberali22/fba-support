# frozen_string_literal: true

class PullInventoryOrderWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform
    User.joins(:qb_subscriptions).where(mws_key_valid: true).pluck(:id).each do |user_id|
      UserPullInventoryOrderWorker.perform_async(user_id)
    end
  end
end
