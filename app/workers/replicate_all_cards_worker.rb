class ReplicateAllCardsWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :default

  def perform(user_id)
    ReplicateAllCardsService.new(user_id).replicate_all
  end
end
