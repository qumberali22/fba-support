require 'peddler'
class PullStrandedInventoryWorker
  include Sidekiq::Worker
  sidekiq_options :retry => false, :backtrace => true, :queue => :default
  def perform(user_id = nil)
    user = User.find_by(id: user_id)
    return unless user

    reports = user.mws_report_requests.readable_listed.where(report_type: '_GET_STRANDED_INVENTORY_UI_DATA_')
    return if reports.blank?
    report = reports.last
    data_set = []
    columns = [:sku, :stranded_reason, :user_id]
    begin
      puts "Repport ID: #{report.id}"
      client = MWS.reports(marketplace: user.mws_market_place_id,
        merchant_id: user.seller_id.to_s.upcase,
        aws_access_key_id: ENV["AWS_ACCESS_KEY_ID"],
        auth_token: user.mws_access_token,
        aws_secret_access_key: ENV["AWS_SECRET_ACCESS_KEY"])

      response = client.get_report(report.report_id).parse
      response.each  do |line|
        data_set << {
          sku: line["sku"].to_s,
          stranded_reason: line["stranded-reason"].to_s,
          user_id: user.id
        }
      end
    rescue Exception => error
      puts error
    end

    SellerSku.import(columns, data_set, validate: true, on_duplicate_key_update: [:stranded_reason])
    user.seller_skus.where(stranded: false).where(sku: data_set.map{|x| x[:sku]}).update_all(stranded: true)
    user.seller_skus.where(stranded: true).where.not(sku: data_set.map{|x| x[:sku]}).update_all(stranded: false)

    reports.update_all(report_read_status: 'read', done_no_data: false)
  end
end
