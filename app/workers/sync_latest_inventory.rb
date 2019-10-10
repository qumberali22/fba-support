require 'net/http'
require 'peddler'

class SyncLatestInventory
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform(user_id = nil)
    puts "TIME START >>>> #{Time.now}"
    report = "_GET_MERCHANT_LISTINGS_ALL_DATA_"
    users = if user_id.present?
              User.where(id: user_id)
            else
              User.where(mws_key_valid: true)
            end
    puts users.ids
    users.each do |user|
      begin
        client = MWS.reports(marketplace: user.mws_market_place_id,
          merchant_id: user.seller_id,
          aws_access_key_id: ENV["AWS_ACCESS_KEY_ID"],
          auth_token: user.mws_access_token,
          aws_secret_access_key: ENV["AWS_SECRET_ACCESS_KEY"])
        start_date =  Time.now - 15.minutes
        end_date =  Time.current

        opt = {
          marketplace_id_list: user.mws_market_place_id,
          start_date: start_date.iso8601,
          end_date: end_date.iso8601,
        }
        response = client.request_report(report, opt).parse
        response = response["ReportRequestInfo"]

        unless response["ReportRequestId"].empty?
          user.mws_report_requests.create([{report_request_id: response["ReportRequestId"], report_type: report, start_date: start_date, end_date: end_date, report_read_status: 'not_yet', report_processing_status: response["ReportProcessingStatus"], attempt: 0}])
          puts response["ReportRequestId"]
        end
      rescue Exception => error
        puts error
      end
    end
    sleep(10)
    GlobalRequestListReportWorker.new.perform(report, users.ids)
    sleep(10)
    GlobalReadReportWorker.new.perform(users.ids)
    puts "TIME END >>>> #{Time.now}"
  end
end
