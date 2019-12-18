# frozen_string_literal: true

class UserPullInventoryOrderWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform(user_id)
    user = User.find_by(id: user_id)
    return if user.nil?

    UserOrdersUpdater.call(user: user)
  end
end
