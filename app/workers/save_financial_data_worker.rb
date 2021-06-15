class SaveFinancialDataWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :financials

  def perform(user_id, start_time, end_time)
    user = User.find_by(id: user_id)
    report_type = "list_financial_events"
    SaveFinancialDataService.new(user)
                            .save_financial_report_data(report_type,
                                                        start_time,
                                                        end_time)
  end
end
