class SyncHistoricalDataForFinancials
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :default
  def perform(user_id, start_time, end_time, create_log = true)
    report_type = "list_financial_events"
    users = user_id.present? ? User.where(id: user_id) : User.where(mws_key_valid: true)
    users.each do |user|
      begin
        if create_log
          log = ReportLog.create(report_type: "FinancialEvent",
                                 last_ran_at: DateTime.now,
                                 start_time: start_time,
                                 end_time: end_time,
                                 user_id: user.id)
        end
        puts "saving financial data of #{user.email} for dates #{start_time} --  #{end_time}"
        SaveFinancialDataService.new(user)
                                .save_financial_report_data(report_type,
                                                            start_time,
                                                            end_time)
      rescue => e
        p "Error for financials for user #{user.email} and error: #{e}"
      end
    end
  end
end
