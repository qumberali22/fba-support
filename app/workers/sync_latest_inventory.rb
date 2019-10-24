require 'net/http'
require 'peddler'

class SyncLatestInventory
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform(user_id)
    user = User.find_by(id: user_id)
    report = "_GET_MERCHANT_LISTINGS_ALL_DATA_"
    puts "PROCESSING INVENTORY OF #{user.email}"
    begin
      client = MWS.reports(marketplace: user.mws_market_place_id,
        merchant_id: user.seller_id,
        aws_access_key_id: ENV["AWS_ACCESS_KEY_ID"],
        auth_token: user.mws_access_token,
        aws_secret_access_key: ENV["AWS_SECRET_ACCESS_KEY"])
      start_date =  Time.now - 15.minutes
      end_date =  Time.current

      response = client.request_report(report).parse
      response = response["ReportRequestInfo"]

      unless response["ReportRequestId"].empty?
        user.mws_report_requests.create([{report_request_id: response["ReportRequestId"], report_type: report, start_date: start_date, end_date: end_date, report_read_status: 'not_yet', report_processing_status: response["ReportProcessingStatus"], attempt: 0}])
        puts response["ReportRequestId"]
      end
    rescue Exception => error
      puts error
    end
    puts "WAITING FOR REQUEST REPORT"
    sleep(10)
    GlobalRequestListReportWorker.new.perform(report, [user.id])
    puts "WAITING FOR GETTING DATA REPORT"
    sleep(10)
    GlobalReadReportWorker.new.perform([user.id])
  end


end
