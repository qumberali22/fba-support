class SyncHistoricalDataForFinancials
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :default
  def perform(report_type = "list_financial_events", user, start_time, end_time)
    users = user.present? ? [user] : User.where(mws_key_valid: true)
    users.each do |user|
      begin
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
