class GenerateFinancialDataWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true

  def perform()
    users = User.where(mws_key_valid: true).each do |user|
      log = user.report_logs.latest_financial_log
      unless log.present?
        log = user.report_logs.create(report_type: "FinancialEvent", last_ran_at: (DateTime.now - 1.month).beginning_of_day)
      end
      start_time = log.last_ran_at
      start_time = start_time.strftime("%Y-%m-%d %H:00:00").to_time
      while (start_time < Time.now)
        begin
          end_time = (start_time + 1.hour).strftime("%Y-%m-%d %H:00:00").to_time
          next if end_time > Time.now
          SaveFinancialDataWorker.perform_async(user.id, start_time, end_time)
        rescue => e
          p "Error for financials for user #{user.email} and error: #{e.message}"
        end
        start_time += 1.hour
        user.report_logs.create(report_type: "FinancialEvent", last_ran_at: start_time)
      end
    end
  end
end
