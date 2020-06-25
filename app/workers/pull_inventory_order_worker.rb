# frozen_string_literal: true

class PullInventoryOrderWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform
    User.where(id: 8).pluck(:id).each do |user_id|
      UserPullInventoryOrderWorker.new.perform(user_id)
    end
  end
end
