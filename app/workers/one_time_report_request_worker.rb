class OneTimeReportRequestWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform(reports_type = "ONETIME")
    RequestReportService.new(reports_type, 180).schedule_reports
  end
end
