class MwsAmazonWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker
  sidekiq_options retry: 3, queue: 'mws'

  def perform(report_type, user_id, start_time, end_time)
    @user = User.find(user_id)
    begin
      options = {start_date: start_time, end_date: end_time}
      if report_type.to_s.first == '_'
        init_obj('MWS::Reports::Client')
        request = @client.request_report(report_type, options)
        request_response = request.parse
        request_id = request_response['ReportRequestInfo']['ReportRequestId']
        options[:request_id] = request_id
        sleep(30)
        while (true)
          report_data = @client.get_report_request_list({ report_request_id_list: [options[:request_id]] }).parse
          status = report_data['ReportRequestInfo']['ReportProcessingStatus']
          puts status
          break unless status == '_IN_PROGRESS_'
          sleep(30)
        end
        SaveMwsReportData.new(@client).save_report_data(report_type, user_id, options)
      elsif report_type == 'list_inventory_supply'

        init_obj('MWS::FulfillmentInventory::Client')
        options[:query_start_date_time] = start_time
        options[:response_group] = 'Detailed'
        SaveFulfillmentInvenotryData.new(@client).save_fulfillment_inventory_report_data(report_type, user_id, options)
      end
    rescue Exception => e
      error_details = [e.message, e.backtrace.join("\n")].join("\n")
      puts error_details
    end
  end

  def init_obj(type)
    @client = Object.const_get(type).new(
      marketplace: @user.mws_market_place_id,
      merchant_id: @user.seller_id.to_s.upcase,
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'],
      auth_token: @user.mws_access_token,
    )
  end
end
