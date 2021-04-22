class LatestAmazonReportService
  def initialize(user)
    @user = user
    @client = MWS.reports(marketplace: @user.mws_market_place_id,
      merchant_id: @user.seller_id.to_s.upcase,
      aws_access_key_id: ENV["AWS_ACCESS_KEY_ID"],
      auth_token: @user.mws_access_token,
      aws_secret_access_key: ENV["AWS_SECRET_ACCESS_KEY"]
    )
  end

  def get_report(report_type = "_GET_FBA_MYI_UNSUPPRESSED_INVENTORY_DATA_")
    begin
      response = @client.get_report_list(report_type_list: [report_type]).parse
      if response['ReportInfo']
        report_id = response['ReportInfo'].first['ReportId']
      end
      { report_id: report_id, success: true }
    rescue => e
      { success: false, message: e.message }
    end
  end
end
