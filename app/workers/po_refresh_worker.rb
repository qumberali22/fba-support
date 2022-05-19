class PoRefreshWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform(vendor_id, emails = nil)
    PoRefreshService.new(vendor_id, emails).refresh_current_po
  end
end