require 'net/http'
require 'peddler'

class SyncLastMonthFinancials
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform(initial_date = "07 Sep 2019")
    date = initial_date.to_datetime.beginning_of_day
    date_range = []
    while date < DateTime.now
      date_range << {start_time: date, end_time: date + 1.hour}
      date = date + 1.hour
    end
    min_diff = 10
    date_range.each do |range|
      SyncHistoricalDataForFinancials.perform_at(min_diff.seconds.from_now,
                                                 'list_financial_events',
                                                  nil,
                                                  range[:start_time].iso8601,
                                                  range[:end_time].iso8601)
      min_diff += 20
    end
  end
end
