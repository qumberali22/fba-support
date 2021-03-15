require 'peddler'
class GlobalRequestListReportWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :default
  def perform(report_type = nil, user_id = nil)
    mws_developer_id = ENV["AWS_ACCESS_KEY_ID"]
    mws_developer_secret = ENV["AWS_SECRET_ACCESS_KEY"]
    users = if user_id.present?
              User.where(id: user_id)
            else
              User.where(mws_key_valid: true)
            end
    users.find_each do |user|
      reports = if report_type.present?
                  user.mws_report_requests.where(report_type: report_type)
                else
                  user.mws_report_requests
                end
      reports.not_listed.each do |report|
        begin
          client = MWS.reports(marketplace: user.mws_market_place_id,
            merchant_id: user.seller_id.to_s.upcase,
            aws_access_key_id: mws_developer_id,
            auth_token: user.mws_access_token,
            aws_secret_access_key: mws_developer_secret)

          opt = {
            report_request_id_list: [report.report_request_id],
          }

          response = client.get_report_request_list(opt).parse
          response = response["ReportRequestInfo"]

          attempt = report.attempt.to_i + 1
          report_id = report.report_id
          report_read_status = report.report_read_status
          done_no_data = report.done_no_data
          unless response["GeneratedReportId"].blank?
            report_id = response["GeneratedReportId"]
            report_read_status = "ready"
          end
          if response["ReportProcessingStatus"].to_s == "_CANCELLED_" || response["ReportProcessingStatus"].to_s == "_DONE_NO_DATA_"
            if report.report_type = "_GET_FBA_MYI_UNSUPPRESSED_INVENTORY_DATA_"
              report_id = LatestAmazonReportService.new(user).get_report[:report_id]
              report.update(report_id: report_id,
                            report_read_status: report_read_status,
                            attempt: attempt
                           )
              else
                report_read_status = "read"
              end
          end
          done_no_data = response["ReportProcessingStatus"].to_s == "_DONE_NO_DATA_"
          report.update(report_id: report_id, report_read_status: report_read_status, done_no_data: done_no_data, attempt: attempt)
        rescue Exception => error
          puts "Error to request report_list"
          puts error
        end
      end
    end
  end
end
