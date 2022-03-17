class UserStatWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform
    UserStatWorkerService.new.stats_for_users
  end
end
