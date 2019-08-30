namespace :remove do
  desc "Removes 2 Months OLD logs"
  task old_logs: :environment do
    ReportLog.where('created_at <= ?', 60.days.ago).destroy_all
    # TODO: IDENTIFY MORE THINGS TO BE DELETED AND ADD THOSE IN THIS TASK
  end
end
