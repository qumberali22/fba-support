class ProcessStrandedReportWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :default

  def perform(user_id)
    ProcessStrandedReportService.new.process_report(user_id)
  end
end
