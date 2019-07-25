namespace :reports do
  desc "Run more recurring reports"
  task run_real_time: :environment do
    GlobalRequestReportWorker.perform_async('REAL_TIME')
  end
end
