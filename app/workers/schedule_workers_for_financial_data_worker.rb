class ScheduleWorkersForFinancialDataWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true

  def perform()
    min_diff = 10
    [2, 4, 6, 8, 10, 12].each do |current_month|
      start_date = current_month.month.ago.to_date
      end_date   = (current_month - 2).month.ago.to_date
      total_calls = (end_date - start_date).to_i * 24
      (0..total_calls).each_with_index do |n, index|
        start_time = (start_date.to_time + n.hours).iso8601
        end_time = (start_date.to_time + (n+1).hours).iso8601
        SyncHistoricalDataForFinancials.perform_at(min_diff.seconds.from_now,
                                                   'list_financial_events',
                                                   nil,
                                                   start_time,
                                                   end_time)
        puts min_diff.seconds.from_now, start_time, end_time
        sleep(0.5)
        min_diff += 20 #adding 20 second time difference between requests
      end
      min_diff += 86400 #adding one day time difference in requests for other two months.
    end
  end
end
