class SyncLatestInventory
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform(user_id)
    user = User.find_by(id: user_id)
    return unless user.mws_key_valid

    report = "_GET_MERCHANT_LISTINGS_ALL_DATA_"
    begin
      client = MWS.reports(marketplace: user.mws_market_place_id,
        merchant_id: user.seller_id.to_s.upcase,
        aws_access_key_id: ENV["AWS_ACCESS_KEY_ID"],
        auth_token: user.mws_access_token,
        aws_secret_access_key: ENV["AWS_SECRET_ACCESS_KEY"])
      start_date =  Time.now - 15.minutes
      end_date =  Time.current

      opt = {
        marketplace_id_list: [user.mws_market_place_id],
      }

      response = client.request_report(report, opt).parse
      response = response["ReportRequestInfo"]

      unless response["ReportRequestId"].empty?
        user.mws_report_requests.create([{report_request_id: response["ReportRequestId"], report_type: report, start_date: start_date, end_date: end_date, report_read_status: 'not_yet', report_processing_status: response["ReportProcessingStatus"], attempt: 0}])
        report_request_id = response["ReportRequestId"]
      end
    rescue Exception => error
      puts error
      return
    end
    retries = 1
    sleep(30)
    while(retries <= 4)
      GlobalRequestListReportWorker.new.perform(report, [user.id])
      report_status = user.mws_report_requests.find_by(report_request_id: report_request_id, report_type: "_GET_MERCHANT_LISTINGS_ALL_DATA_")&.report_read_status
      if report_status != "ready" && report_status != "read"
        retries +=1
        sleep(30 * retries)
      else
        break
      end
    end
    #GlobalRequestListReportWorker.new.perform(report, [user.id])
    sleep(30)
    GlobalReadReportWorker.new.perform([user.id])
  end


end
