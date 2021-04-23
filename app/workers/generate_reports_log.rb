class GenerateReportsLog
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true

  def perform()
    date = Date.today
    month = I18n.l(date, format: "%B")
    year = I18n.l(date, format: "%Y")

    FileUtils::mkdir_p 'public/reports_log/csvs'
    file_path = Rails.root.join("public/reports_log/csvs","#{month}_#{year}_financials.csv")
    csv = CSV.open(file_path, "w") do |csv|
      csv << ["Date", "Email", "Name", "Last Run At", "Created At", "Total Import Count", "Report Type", "Status", "Total Records", "Start Time", "End Time"]
      users = User.joins(:qb_subscriptions).where(mws_key_valid: true).each do |user|
        logs = user.report_logs.financial_logs_for_last
        if logs
          count = logs.count
          logs.each do |log|
            csv << [Date.today.to_s, user.email, user.full_name, log.last_ran_at, log.created_at, count, log.report_type, log.status, log.total_records, log.start_time, log.end_time]
          end
        end
        reports = ["_GET_FBA_FULFILLMENT_REMOVAL_ORDER_DETAIL_DATA_", "_GET_FBA_FULFILLMENT_REMOVAL_SHIPMENT_DETAIL_DATA_", "_GET_FLAT_FILE_ALL_ORDERS_DATA_BY_LAST_UPDATE_", "_GET_FLAT_FILE_ALL_ORDERS_DATA_BY_ORDER_DATE_"]
        logs = user.report_logs.where(report_type: reports).where("created_at >= ? AND created_at < ?", (Date.today - 1.day).to_time, Date.today.to_time)
        if logs
          count = logs.count
          logs.each do |log|
            csv << [Date.today.to_s, user.email, user.full_name, log.last_ran_at, log.created_at, count, log.report_type, log.status, log.total_records, log.start_time, log.end_time]
          end
        end
      end
    end
    UserMailer.financials_daily_log(file_path).deliver_now
  end


end


