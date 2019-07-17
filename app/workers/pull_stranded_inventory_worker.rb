require 'peddler'
class PullStrandedInventoryWorker
  include Sidekiq::Worker
  sidekiq_options :retry => false, :backtrace => true, :queue => :default
  def perform(user_id = nil)
    mws_developer_id = ENV["AWS_ACCESS_KEY_ID"]
    mws_developer_secret = ENV["AWS_SECRET_ACCESS_KEY"]
    users = User.where(mws_key_valid: true)
    unless user_id.nil?
      users = users.where(:id => user_id)
    end
    users.each do |user|
      vendor_ids =  Vendor.where(user_id: user.id).pluck(:id)
      stranded_skus = []
      report = user.mws_report_requests.readable_listed.where(report_type: '_GET_STRANDED_INVENTORY_UI_DATA_').last
      if report.nil?
        next
      end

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
          newly_created = false
          if new_sku.nil?
            puts "new stranded SKU #{seller_sku}"
            newly_created = true
            new_sku = user.seller_skus.create({sku: seller_sku, fnsku: fnsku})
          end

          item_name =  line["product-name"].to_s
          new_sku.item_name = item_name


          item_condition = line["condition"].to_s

          new_sku.item_condition = item_condition

          new_sku.fnsku = fnsku

          asin =  Vendorasin.find_by(:asin => asin1)
          if asin.nil?
            asin = Vendorasin.create({asin: asin1, fetched: 0})
          end
          new_sku.vendorasin_id = asin.id

          fulfillment_channel = line["fulfilled-by"].to_s

          if fulfillment_channel == 'Amazon'
            new_sku.fulfillment_channel = 'AMAZON_NA'
          else
            new_sku.fulfillment_channel = 'DEFAULT'
          end

          price =  line["your-price"].to_s.to_f
          new_sku.price = price


          # merchant_shipping_group=line[27]

          new_sku.sku_status = "ITEM_STRANDED"
          new_sku.status = "ITEM_STRANDED"
          stranded_skus << new_sku.id
          new_sku.save
        end
        
        user.seller_skus.where(status: "ITEM_STRANDED").where.not(id: stranded_skus).update_all(status: "Pending")

        report.report_read_status = "read"
        report.save
      rescue Exception => error
        puts error
      end
    end
  end
end
