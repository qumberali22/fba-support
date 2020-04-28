class NotifyAboutSkusWithHighPackCountWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform
    SkusNotificationService.new.high_pack_count_skus_notification
  end
end
