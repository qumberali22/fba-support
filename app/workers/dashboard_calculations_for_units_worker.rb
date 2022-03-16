class DashboardCalculationsForUnitsWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker
  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform
    DashboardCalculationsForUnitsService.new.stats_for_dashboard     
  end
end
  