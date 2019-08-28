namespace :financials do
  desc "Pulls daily inventory and syncs it with SKUs"
  task save_financial_data: :environment do
    log = ReportLog.latest_financial_log
    unless log.present?
      log = ReportLog.create(report_type: "FinancialEvent",
                             last_ran_at: (DateTime.now - 1.year).beginning_of_day)
    end
    start_time = log.last_ran_at
    end_time = start_time + 1.hours
    end_time = end_time - 20.minutes if end_time > DateTime.now
    users = User.where(mws_key_valid: true).each do |user|
      begin
        SaveFinancialDataService.new(user)
                                .save_financial_report_data("list_financial_events",
                                                            start_time,
                                                            end_time)
      rescue => e
        p "Error for financials for user #{user.email} and error: #{e}"
      end
    end
    ReportLog.create(report_type: "FinancialEvent", last_ran_at: end_time)
    sleep 2.minutes
    GenerateCombinedDataService.new.generate_data
  end
end
