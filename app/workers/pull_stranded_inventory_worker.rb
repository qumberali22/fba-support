require 'peddler'
class PullStrandedInventoryWorker
  include Sidekiq::Worker
  sidekiq_options :retry => false, :backtrace => true, :queue => :default
  def perform(user_id = nil)
    mws_developer_id = ENV["AWS_ACCESS_KEY_ID"]
    mws_developer_secret = ENV["AWS_SECRET_ACCESS_KEY"]
    user = User.find_by(id: user_id)
    return unless user

    stranded_skus = []
    reports = user.mws_report_requests.readable_listed.where(report_type: '_GET_STRANDED_INVENTORY_UI_DATA_')
    return if reports.blank?
    report = reports.last
    begin
      puts "Repport ID: #{report.id}"
      client = MWS.reports(marketplace: user.mws_market_place_id,
        merchant_id: user.seller_id,
        aws_access_key_id: mws_developer_id,
        auth_token: user.mws_access_token,
        aws_secret_access_key: mws_developer_secret)

      response = client.get_report(report.report_id).parse
      data_set = []
      columns = [:sku, :item_name, :item_condition, :fnsku, :price, :vendorasin_id, :fulfillment_channel, :stranded, :user_id]
      response.each  do |line|
        asin =  Vendorasin.find_by(:asin => line["asin"].to_s)
        asin = Vendorasin.create({asin: line["asin"].to_s, fetched: 0}) if asin.nil?
        fulfillment_channel = line["fulfilled-by"].to_s == 'Amazon' ? 'AMAZON_NA' : 'DEFAULT'
        data_set << {
          sku: line["sku"].to_s,
          item_name: line["product-name"].to_s,
          item_condition: line["condition"].to_s,
          fnsku: line["fnsku"].to_s,
          price: line["your-price"].to_s.to_f,
          vendorasin_id: asin.id,
          fulfillment_channel: fulfillment_channel,
          stranded: true,
          user_id: user.id
        }
      end

      # SellerSku.import(columns, data_set, validate: true, on_duplicate_key_update: [:item_name, :item_condition, :fnsku, :price, :vendorasin_id, :fulfillment_channel, :stranded])
      user.seller_skus.where(stranded: false).where(sku: data_set.map{|x| x[:sku]}).update_all(stranded: true)
      user.seller_skus.where(stranded: true).where.not(sku: data_set.map{|x| x[:sku]}).update_all(stranded: false)

      reports.update_all(report_read_status: 'read')
    rescue Exception => error
      puts error
    end
  end
end
