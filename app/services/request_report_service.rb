require 'peddler'

class RequestReportService
  #REAL_TIME = Reports to be run every 6 Hours
  #DAILY = Reports to be run once in a day
  def initialize(reports_type = "REAL_TIME", days = 1)
    @reports_type = reports_type
    @days = days
    if @reports_type == "DAILY"
      @report_list = [
        "_GET_FBA_ESTIMATED_FBA_FEES_TXT_DATA_",
        "_GET_FBA_FULFILLMENT_INVENTORY_HEALTH_DATA_",
      ]
    elsif @reports_type == "ONETIME"
      @report_list = [
        "_GET_FBA_FULFILLMENT_REMOVAL_SHIPMENT_DETAIL_DATA_",
      ]
    else
      @report_list = [
        "_GET_FLAT_FILE_ALL_ORDERS_DATA_BY_LAST_UPDATE_",
        "_GET_FBA_MYI_ALL_INVENTORY_DATA_",
        "_GET_FBA_MYI_UNSUPPRESSED_INVENTORY_DATA_",
        "_GET_STRANDED_INVENTORY_UI_DATA_",
        "_GET_FBA_FULFILLMENT_REMOVAL_SHIPMENT_DETAIL_DATA_",
      ]
    end
  end

  def schedule_reports
    mws_developer_id = ENV["AWS_ACCESS_KEY_ID"]
    mws_developer_secret = ENV["AWS_SECRET_ACCESS_KEY"]

    User.where(mws_key_valid: true).find_each do |user|
      begin
        client = MWS.reports(marketplace: user.mws_market_place_id,
          merchant_id: user.seller_id,
          aws_access_key_id: mws_developer_id,
          auth_token: user.mws_access_token,
          aws_secret_access_key: mws_developer_secret)

        end_date =  Time.current
        @report_list.each do |report|
          if report == "_GET_FLAT_FILE_ALL_ORDERS_DATA_BY_LAST_UPDATE_"
            start_date =  @days > 1 ? @days.day.ago : 1.month.ago
          else
            start_date = @days.day.ago
          end

          opt = {
            marketplace_id_list: user.mws_market_place_id,
            start_date: start_date.iso8601,
            end_date: end_date.iso8601,
          }

          response = client.request_report(report, opt).parse
          response = response["ReportRequestInfo"]

          unless response["ReportRequestId"].empty?
            user.mws_report_requests.create([{report_request_id: response["ReportRequestId"], report_type: report, start_date: start_date, end_date: end_date, report_read_status: 'not_yet', report_processing_status: response["ReportProcessingStatus"], attempt:0}])
            puts response["ReportRequestId"]
          end
        end
      rescue Exception => error
        puts error
      end
    end
  end

end
