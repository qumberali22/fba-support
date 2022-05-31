class GenerateWorkersForCombinedDataService

  def initialize(start_time = nil)
    @start_time = start_time
  end

  def generate_workers
    User.joins(:qb_subscriptions).where(mws_key_valid: true).each do |user|
      GenerateCombinedDataWorker.perform_async(user.id, @start_time)
    end
  end
end
