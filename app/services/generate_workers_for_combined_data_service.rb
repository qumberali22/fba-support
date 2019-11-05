class GenerateWorkersForCombinedDataService

  def initialize(start_time = Time.now - 1.months)
    @start_time = start_time
  end

  def generate_workers
    User.where(mws_key_valid: true).each do |user|
      GenerateOneTimeCombinedDataWorker.perform_async(user.id, @start_time)
    end
  end
end
