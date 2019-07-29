class GlobalRequestReportWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform(reports_type = "REAL_TIME")
    RequestReportService.new(reports_type).schedule_reports
  end
end
