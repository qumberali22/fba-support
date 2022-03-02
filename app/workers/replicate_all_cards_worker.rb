class ReplicateAllCardsWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :default

  def perform(user)
    ReplicateAllCardsService.new(user).replicate_all
  end
end
