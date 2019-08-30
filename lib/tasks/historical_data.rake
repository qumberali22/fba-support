namespace :historical_data do
  desc "Saves historical Data"
  task sync_data: :environment do
    ScheduleWorkersForFinancialDataWorker.perform_async
  end
end
