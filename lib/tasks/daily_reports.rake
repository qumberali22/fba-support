namespace :reports do
  desc "Runs Daily reports"
  task run_daily: :environment do
    GlobalRequestReportWorker.perform_async('DAILY')
  end
end
