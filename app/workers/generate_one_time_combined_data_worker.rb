class GenerateOneTimeCombinedDataWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform(user_id, start_time)
    GenerateCombinedDataService.new(user_id, start_time).generate_data
  end
end
