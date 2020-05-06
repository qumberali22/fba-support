class NotifyAboutSkusWithMissingCostWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform
    SkusNotificationService.new.missing_cost_skus_notification
  end
end
