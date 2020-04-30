require 'peddler'
class PullStrandedInventoryWorker
  include Sidekiq::Worker
  sidekiq_options :retry => false, :backtrace => true, :queue => :default
  def perform(user_id = nil)
    mws_developer_id = ENV["AWS_ACCESS_KEY_ID"]
    mws_developer_secret = ENV["AWS_SECRET_ACCESS_KEY"]
    user = User.where(id: user_id, mws_key_valid: true).last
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
      response.each  do |line|
        asin1 = line["asin"].to_s
        seller_sku = line["sku"].to_s
        fnsku = line["fnsku"].to_s
        new_sku = user.seller_skus.find_by(:sku => seller_sku)
        if new_sku.nil?
          puts "new stranded SKU #{seller_sku}"
          new_sku = user.seller_skus.create({sku: seller_sku, fnsku: fnsku})
        end

        new_sku.item_name = line["product-name"].to_s
        item_condition = line["condition"].to_s
        new_sku.item_condition = item_condition
        new_sku.fnsku = fnsku
        new_sku.price = line["your-price"].to_s.to_f

        asin =  Vendorasin.find_by(:asin => asin1)
        asin = Vendorasin.create({asin: asin1, fetched: 0}) if asin.nil?
        new_sku.vendorasin_id = asin.id

        if line["fulfilled-by"].to_s == 'Amazon'
          new_sku.fulfillment_channel = 'AMAZON_NA'
        else
          new_sku.fulfillment_channel = 'DEFAULT'
        end

        new_sku.stranded = true
        stranded_skus << new_sku.id
        new_sku.save
      end

      user.seller_skus.where(stranded: true).where.not(id: stranded_skus).update_all(stranded: false)

      report.report_read_status = 'read'
      report.save

      reports.update_all(report_read_status: 'read')
    rescue Exception => error
      puts error
    end
  end
end
