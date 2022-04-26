class RolloutEmailForDropShipMappingWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :default

  def perform
    RolloutEmailForDropShipMappingService.send_email_to_drop_ship_mapping
  end
end
