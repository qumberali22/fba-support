require 'net/http'
require 'peddler'

class SyncLastMonthFinancials
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform(start_date = "01 Oct 2019", end_date = "10 Oct 2019", user_id = nil)
    date = start_date.to_datetime.beginning_of_day
    date_range = []
    end_date = end_date.to_date.end_of_day
    while date < end_date
      date_range << {start_time: date, end_time: date + 1.hour}
      date = date + 1.hour
    end
    min_diff = 10
    date_range.each do |range|
      SyncHistoricalDataForFinancials.perform_at(min_diff.seconds.from_now,
                                                  user_id,
                                                  range[:start_time].iso8601,
                                                  range[:end_time].iso8601,
                                                  false)
      min_diff += 20
    end
  end
end
