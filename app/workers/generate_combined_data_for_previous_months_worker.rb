class GenrateCombinedDataForPreviousMonthsWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform()
    #AS IN CURRENT TIME, DATA 5 MONTHS AGO IS ALREADY DONE, SO WE NEED TO PARSE DATA FROM 4 MONTHS AGO TILL NOW
    last_month_till_data_available = 5
    ([4, 3, 2, 1]).each do |month|
      puts "FINE ME IN FILE, PROCESSING #{month} MONTH NOW"
      GenerateCombinedDataService.new(Date.today - month.months).generate_data
      sleep(10)
    end
  end
end
