namespace :unsynced_missing_reports do
  desc "Send Notifications of reports which are not synced."

  task notify: :environment do
    report_types = ReportSyncHistory.pluck(:report_type).uniq
    
    hash = {}
    report_types.each do |report|
      hash[report]= {"missing"=>[], "unsynced"=>[]}
    end
  
    users = User.joins(:qb_subscriptions, :amz_marketplaces, :stores).where(users: { mws_key_valid: true }).where(stores: { platform_type: 'Amazon', region: 'na', user_status: 'active' }).where.not(stores: { refresh_token: nil }).distinct
    users.each do |user|
      puts "starting user: #{user.id}"
      reports = user.report_sync_histories
      missing_reports = report_types - reports.pluck(:report_type)
      unsynced_reports = []
      
      missing_reports.map {|missing_report| hash[missing_report]['missing'] << user.id }
      
      reports.each do |report|
        result = check_if_report_is_valid(report)
        hash[report.report_type]['unsynced'] << user.id unless result.nil?
      end
    end
    send_message_to_slack(hash.to_json)
  end

  def send_message_to_slack(text)
    begin
      url = URI("https://hooks.slack.com/services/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")
      http = Net::HTTP.new(url.host, url.port)
      request = Net::HTTP::Post.new(url)
      request.body = JSON.dump({"text": text})
      http.use_ssl = true
      response = http.request(request)
      puts "sent: #{response.read_body}"
    rescue => exception
      puts "could not sent message: #{text}"
    end
  end

  def check_if_report_is_valid(report)
    return report.report_type if report.report_type=="GET_FBA_MYI_UNSUPPRESSED_INVENTORY_DATA" && report.last_synced_at < Time.now - 5.hours
    return report.report_type if report.report_type=="GET_MERCHANT_LISTINGS_ALL_DATA" && report.last_synced_at < Time.now - 2.hours
    return report.report_type if report.report_type=="GET_RESERVED_INVENTORY_DATA" && report.last_synced_at < Time.now - 5.hours
    return report.report_type if report.report_type=="GET_FBA_FULFILLMENT_REMOVAL_SHIPMENT_DETAIL_DATA" && report.last_synced_at < Time.now - 25.hours
    return report.report_type if report.report_type=="GET_FBA_FULFILLMENT_INVENTORY_HEALTH_DATA" && report.last_synced_at < Time.now - 25.hours
    return report.report_type if report.report_type=="GET_FBA_FULFILLMENT_REMOVAL_ORDER_DETAIL_DATA" && report.last_synced_at < Time.now - 25.hours
  end
end
