class ScheduleStrandedReportsWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :default

  def perform()
    User.where(mws_key_valid: true).limit(1).each do |user|
      ProcessStrandedReportWorker.perform_async(user.id)
    end
  end
end
