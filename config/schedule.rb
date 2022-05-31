# Use this file to easily define all of your cron jobs.
#
# It's helpful, but not entirely necessary to understand cron before proceeding.
# http://en.wikipedia.org/wiki/Cron

# Example:
#
# set :output, "/path/to/my/cron_log.log"
#
# every 2.hours do
#   command "/usr/bin/some_great_command"
#   runner "MyModel.some_method"
#   rake "some:great:rake:task"
# end
#

case @environment

when 'production'

  every 30.minutes do
    rake "reports:process_stranded_reports", :environment => :production
  end

  every 30.minutes do
    rake "sync_unverified_order_items", :environment => :production
  end

  # every 1.day, at: "01:00 am" do
  #   rake "reports:run_daily", :environment => :production
  # end

  every 4.hours do
    runner "GlobalRequestListReportWorker.perform_async()", :environment => :production
  end

  # every 1.day, at: '7:00 am' do
  #   runner "GlobalReadReportWorker.perform_async()", :environment => :production
  # end

  every 1.day, at: '1:00 pm' do
    runner "SyncPoInformationInVendor.new.perform()", environment: :production
  end

  every 1.day, at: '4:00 am' do
    runner "SyncWorkOrderSoldQuantity.new.perform()", environment: :production
  end

  every 1.day at: '08:00 am' do
    runner 'RolloutEmailForDropShipMappingWorker.perform_async', environment: :production
  end

  # every 1.day, at: '1:00 pm' do
  #   rake "work_order_mail_to_warehouse", :environment => :production
  # end

  # every '30 */4 * * *' do
  #   runner "PullInventoryOrderWorker.new.perform()", :environment => :production
  # end

  every 4.hours do
    runner "UpdateMissingAsinWorker.perform_async()", :environment => :production
  end

  # every 8.hours do
  #   runner "SyncEstimatedFeesWorker.perform_async()", :environment => :production
  # end

  every 1.hour do
    runner "PullInboundShipmentWorker.perform_async()", :environment => :production
  end

  # every 2.hour do
  #   runner "UpdateDailyInventoryWorker.new.perform()", :environment => :production
  # end

  # every 1.day, at: '10:00 am' do
  #   runner "InventoryHealthWorker.perform_async()", :environment => :production
  # end

  # every 1.day, at: '11:00 pm' do
  #   rake "location_items_information_in_warehouse:daily", :environment => :production
  # end

  # every 1.day, at: '12:00 am' do
  #   rake "remove:old_logs", :environment => :production
  # end

  # every 30.minutes do
  #   runner "SyncSellerSkusForAllUsers.new.perform()", :environment => :production
  # end

  # every 2.hour do
  #   runner "SyncInventoryHistoriesForAllUsers.new.perform", environment: :production
  # end

  # every 4.hour do
  #   runner "SyncReservedQuantityForAllUsers.new.perform", environment: :production
  # end

  every "5 */1 * * *" do
    runner "GenerateFinancialDataWorker.new.process()", :environment => :production
  end

  every 1.day, at: '01:15 am' do
    runner "GenerateReportsLog.new.perform()", :environment => :production
  end

  # every 1.hour do
  #   rake "MwsHourly.new.process()", :environment => :production
  # end

  every 3.hours do
    runner "MwsThreeHourly.new.process()", :environment => :production
  end

  # every 1.day, at: '01:00 am' do
  #   runner "MwsDaily.new.process()", :environment => :production
  # end

  every 1.day, at: '02:00 am' do
    runner "ProcessFulfilledRemovalOrder.new.start()", :environment => :production
  end

  every 1.hour do
    runner "GenerateWorkersForCombinedDataService.new.generate_workers", :environment => :production
  end

  every 1.hour do
    runner "FeedJobsMonitoringWorker.perform_async", :environment => :production
  end

  every 1.hour do
    runner "GenerateRepricerFileWorker.perform_async()", :environment => :production
  end

  every 1.day, at: '12:00 am' do
    runner "GenerateAffiliateCsvsWorker.perform_async", :environment => :production
  end

  every 1.month, at: '12:00 am' do
    rake "generate_invoices:storage_invoices", :environment => :production
  end

  every 1.month, at: '12:00 am' do
    rake "generate_invoices:removal_invoices", :environment => :production
  end

  every 1.day, at: '10:00 am' do
    rake "generate_invoices:execute", :environment => :production
  end

  # every 1.day, at: '11:00 pm' do
  #   rake "pay_invoices:shipment_invoices", :environment => :production
  # end

  # every 1.day, at: '10:00 am' do
  #   rake "reports:affiliates_stats_to_manager", :environment => :production
  # end

  every 1.day, at: '10:00 am' do
    rake "reports:affiliates_performance_report_to_manager", :environment => :production
  end

  every 1.day, at: '06:00 pm' do
    runner "VendorPerfomanceReportWorker.new.perform", :environment => :production
  end

  every 1.month, at: '12:00 am' do
    runner "GenerateAffiliateInvoicesWorker.new.perform(1)", :environment => :production
  end

  every 1.month, at: '12:00 am' do
    runner "GenerateWalmartAffiliateInvoicesWorker.new.perform(1)", :environment => :production
  end

  every 6.hour do
    runner "MissingSkuFeeService.new.schedule_workers", :environment => :production
  end

  # every '0 0 5 * *' do
  #   rake "pay_invoices:storage_and_removal_invoices", :environment => :production
  # end

  every 1.day, at: '05:00 am' do
    runner "SchedulePoAutoGenerationService.new.schedule_jobs", :environment => :production
  end

  # every 1.day, at: '09:00 am' do
  #   runner "ChargeFailedInvoicesWorker.perform_async", :environment => :production
  # end

  every 4.hour, at: '12:00 pm' do
    runner "UserStatWorker.perform_async()", :environment => :production
  end

  every 1.hour do
    runner "DashboardCalculationsForUnitsWorker.perform_async()", :environment => :production
  end

  every 1.day, at: '11:00 am' do
    runner "NotifyAboutSkusWithMissingCostWorker.perform_async", :environment => :production
  end

  every 1.day, at: '10:00 am' do
    runner "NotifyAboutSkusWithHighPackCountWorker.perform_async", :environment => :production
  end

  every 1.day, at: '12:00 pm' do
    runner "StatsForReOrderSkusWorker.perform_async", :environment => :production
  end

  every 1.day, at: '01:00 pm' do
    rake "reports:update_quantity_to_be_expire_in_month", :environment => :production
  end

  every 1.day, at: '02:00 pm' do
    rake "reports:check_pending_products", :environment => :production
  end

  # every 1.hour do
  #   rake "drop_ship:fill_sqs_queue", :environment => :production
  # end

  every 1.day, at: '11:00 pm' do
    runner "WorkOrderStatsService.new.send_emails", environment: :production
  end

  # every 1.day, at: '12:05 am' do
    # runner "ChargeSubscription.new.generate_workers", environment: :production
  # end

  every 7.hour do
    runner "SyncDimensionsForAllUsersService.new.sync_dimensions", environment: :production
  end

  every 6.hour do
    runner " SyncShipByDateOfMwsOrdersService.new.sync_ship_by_date", environment: :production
  end

  every 7.hour do
    runner "SyncEstimatedFeeForAllUsersService.new.sync_fees", environment: :production
  end

  every 1.day, at: '11:45 pm' do
    rake "quickbooks:stats_about_qb_charges", environment: :production
  end

  every 1.day, at: '11:40 pm' do
    rake "quickbooks:stats_about_qb_active_users", environment: :production
  end

  every 1.hour do
    runner "SaveAmazonCredentialService.new.perform", environment: :production
  end

when 'staging'

  # every 4.hours do
  #   runner "GlobalRequestListReportWorker.perform_async()", :environment => :staging
  # end

  # every 1.day, at: '7:00 am' do
  #   runner "GlobalReadReportWorker.perform_async()", :environment => :staging
  # end

  every '30 */4 * * *' do
    runner "PullInventoryOrderWorker.new.perform()", :environment => :staging
  end

  # every 8.hours do
  #   runner "SyncEstimatedFeesWorker.perform_async()", :environment => :staging
  # end

  every 1.day, at: '8:00 am' do
    runner "PullInboundShipmentWorker.perform_async()", :environment => :staging
  end

  every 1.day, at: '9:00 am' do
    # runner "UpdateDailyInventoryWorker.new.perform()", :environment => :staging
    runner "CheckValidCredentialsWorker", environment: :staging
  end

  every 1.day, at: '02:30 am' do
    runner "ProcessFulfilledRemovalOrder.new.start()", :environment => :staging
  end

  every 1.month, at: '12:00 am' do
    rake "generate_invoices:storage_invoices", :environment => :staging
  end

  every 1.month, at: '12:00 am' do
    rake "generate_invoices:removal_invoices", :environment => :staging
  end

  every 2.hours do
    rake "unsynced_missing_reports:notify", :environment => :production
  end

when 'development'

end

# every 2.minutes do
 #   runner "User.send_notification", output: { error: "#{path}/log/error.log", standard: "#{path}/log/cron.log" }
# end

# Learn more: http://github.com/javan/whenever
