class NotifyAboutSkusWithHighPackCountWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform
    HighPackcountSkusNotificationService.new.send_notification
  end
end