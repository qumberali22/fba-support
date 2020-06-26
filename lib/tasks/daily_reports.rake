namespace :reports do
  desc "Runs Daily reports"
  task run_daily: :environment do
    GlobalRequestReportWorker.perform_async('DAILY')
  end

  desc "Affiliate Daily Email To Manager"
  task affiliates_stats_to_manager: :environment do
    User.affiliate_managers.includes(:affiliates).each do |manager|
      affiliates_data = []
      manager.affiliates.each do |affiliate|
        sales_data = affiliate.sales_data(Date.yesterday, Date.yesterday)
        affiliates_data << {full_name: affiliate.full_name, email: affiliate.email, sales_data: sales_data} if sales_data[:sales_unit] > 0
      end
      UserMailer.affiliates_stats_for_manager(manager, affiliates_data).deliver_now
    end
  end

  desc "Affiliate Daily Performance Report To Manager"
  task affiliates_performance_report_to_manager: :environment do
    AffiliatesPerformanceService.new.generate_reports
  end
end
