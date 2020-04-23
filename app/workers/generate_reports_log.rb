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
      csv << ["Date", "Email", "Name", "Last Run At", "Created At"]
      users = User.where(mws_key_valid: true).each do |user|
        logs = user.report_logs.financial_logs_for_last
        logs.each do |log|
          generate_csv(csv, user, log.last_ran_at, log.created_at)
        end
        csv << ["", "", "", "", ""]
      end
    end
    UserMailer.financials_daily_log(file_path).deliver_now
  end

  def generate_csv(csv, user, last_ran_at, created_at)
    csv << [Date.today.to_s, user.email, user.full_name, last_ran_at, created_at]
  end

end


