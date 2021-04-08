namespace :reports do
  desc "Run more recurring reports"
  task run_real_time: :environment do
    GlobalRequestReportWorker.perform_async('REAL_TIME')
  end

  desc "Run Stranded Reports"
  task process_stranded_reports: :environment do
    User.joins(:qb_subscriptions).where(mws_key_valid: true).each do |user|
      ProcessStrandedReportWorker.perform_async(user.id)
    end
  end
end
