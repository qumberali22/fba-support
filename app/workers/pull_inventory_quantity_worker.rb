class PullInventoryQuantityWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :default

  def perform(user_id = nil)
    return if user_id.nil?
    user = User.find_by(id: user_id)
    report = user.mws_report_requests.readable_listed.where(report_type: '_GET_FBA_MYI_ALL_INVENTORY_DATA_').last
    if report.nil?
      return
    end
    begin
      client = MWS.reports(marketplace: user.mws_market_place_id,
        merchant_id: user.seller_id,
        aws_access_key_id: ENV["AWS_ACCESS_KEY_ID"],
        auth_token: user.mws_access_token,
        aws_secret_access_key: ENV["AWS_SECRET_ACCESS_KEY"])

      response = client.get_report(report.report_id).parse
      asins = []
      columns_for_seller_skus = [:user_id, :sku, :fnsku, :vendorasin_id, :price, :reserved_quantity, :item_quantity, :inbound_quantity]
      seller_skus = []
      response.each do |line|
        asin =  Vendorasin.where(asin: line["asin"].to_s).first_or_create
        if asin.name.nil? || asin.name.empty?
          asins << asin.asin
        end
        seller_skus << {user_id: user.id,
                        sku: line["sku"].to_s,
                        fnsku: line["fnsku"].to_s,
                        vendorasin_id: asin.id,
                        price: line["your-price"].to_f,
                        reserved_quantity: line["afn-reserved-quantity"].to_i,
                        item_quantity: line["afn-fulfillable-quantity"].to_i,
                        inbound_quantity: line["afn-inbound-working-quantity"].to_i + line["afn-inbound-shipped-quantity"].to_i + line["afn-inbound-receiving-quantity"].to_i
                      }
      end

      Vendorasin.where(asin: asins).update_all(fetched: 0)
      seller_skus.each_slice(200) do |seller_sku|
        SellerSku.import(columns_for_seller_skus, seller_sku, on_duplicate_key_update: [:fnsku, :vendorasin_id, :price, :reserved_quantity, :item_quantity, :inbound_quantity])
      end
      report.report_read_status = "read"
      report.save
    rescue Exception => error
      puts "_GET_FBA_MYI_ALL_INVENTORY_DATA_: #{report.id}"
      puts "pull inventory quantity"
      puts error
    end
  end
end
