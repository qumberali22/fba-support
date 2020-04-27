class SkipSellerSkusFromCalculationWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform
    skus_to_be_skipped = SellerSku.where(skip_from_calculation: false).where('cost = ? OR cost IS NULL ', 0)
    skus_to_be_skipped.in_batches.update_all(skip_from_calculation: true)
  end
end
