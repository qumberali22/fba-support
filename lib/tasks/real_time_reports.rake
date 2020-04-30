namespace :reports do
  desc "Run more recurring reports"
  task run_real_time: :environment do
    GlobalRequestReportWorker.perform_async('REAL_TIME')
  end

  desc "Run Stranded Reports"
  task process_stranded_reports: :environment do
    ScheduleStrandedReportsWorker.perform_async
  end
end
