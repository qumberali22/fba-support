# frozen_string_literal: true

class UpdateUserDailyInventoryWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: true, backtrace: true, queue: :default

  def perform(user_id)
    user = User.find_by(id: user_id)
    return if user.nil?

    UserInventoryUpdater.call(user: user)
  end
end
