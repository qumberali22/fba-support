# frozen_string_literal: true

# Worker not being used anymore
class GenrateCombinedDataForPreviousMonthsWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform
    [4, 3, 2, 1].each do |month|
      puts "FINE ME IN FILE, PROCESSING #{month} MONTH NOW"
      GenerateCombinedDataService.new(Date.today - month.months).generate_data
      sleep(10)
    end
  end
end
