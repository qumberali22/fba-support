class ProcessStrandedReportService

  def process_report(user_id)
    user = User.find_by(id: user_id)
    @report = "_GET_STRANDED_INVENTORY_UI_DATA_"
    request_report(user)

    sleep(10)
    GlobalRequestListReportWorker.new.perform(@report, [user.id])
    sleep(10)
    PullStrandedInventoryWorker.new.perform([user.id])
  end

  def request_report(user)
    mws_developer_id = ENV["AWS_ACCESS_KEY_ID"]
    mws_developer_secret = ENV["AWS_SECRET_ACCESS_KEY"]

    begin
      client = MWS.reports(marketplace: user.mws_market_place_id,
        merchant_id: user.seller_id.to_s.upcase,
        aws_access_key_id: mws_developer_id,
        auth_token: user.mws_access_token,
        aws_secret_access_key: mws_developer_secret)

      opt = {
        marketplace_id_list: user.mws_market_place_id,
      }

      response = client.request_report(@report, opt).parse
      response = response["ReportRequestInfo"]

      unless response["ReportRequestId"].empty?
        user.mws_report_requests.create([{report_request_id: response["ReportRequestId"], report_type: @report, report_read_status: 'not_yet', report_processing_status: response["ReportProcessingStatus"], attempt:0}])
        puts response["ReportRequestId"]
      end
    rescue Exception => error
      puts error
    end
  end

end
