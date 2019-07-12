class SyncEstimatedFeesWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => true, :backtrace => true, :queue => :default


  def perform
    EstimatedFbaFeeService.new().parse_report
  end
end
