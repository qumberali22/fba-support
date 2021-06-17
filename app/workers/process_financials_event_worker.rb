class ProcessFinancialsEventWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :financials

  def perform(user_id)
    user = User.find(user_id)

    log = user.report_logs.latest_financial_log
    unless log.present?
      log = user.report_logs.create(report_type: "FinancialEvent", last_ran_at: (DateTime.now - 1.month).beginning_of_day)
    end
    start_time = log.last_ran_at
    start_time = start_time.strftime("%Y-%m-%d %H:00:00").to_time
    while (start_time < Time.now)
      end_time = (start_time + 1.hour).strftime("%Y-%m-%d %H:00:00").to_time
      break if end_time > Time.now
      puts "User Id: #{user.id}"
      puts "Start Time: #{start_time}"
      puts "Start Time: #{end_time}"
      SaveFinancialDataWorker.new.perform(user.id, start_time, end_time)
      start_time += 1.hour
    end
  end

end
