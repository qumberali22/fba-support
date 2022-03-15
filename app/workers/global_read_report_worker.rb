require 'peddler'
class GlobalReadReportWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform(user_id = nil)

    users = if user_id.present?
              User.joins(:qb_subscriptions).where(id: user_id)
            else
              User.joins(:qb_subscriptions).where(mws_key_valid: true)
            end

    users.each do |user|
      #vendor_ids =  Vendor.where(user_id: user.id).pluck(:id)

      report = user.mws_report_requests.readable_listed.where(report_type: '_GET_MERCHANT_LISTINGS_ALL_DATA_').last

      if report.nil?
        next
      end
      puts "Repport ID: #{report.id}"

      client = MWS.reports(
        marketplace: user.mws_market_place_id,
        merchant_id: user.seller_id.to_s.upcase,
        aws_access_key_id: ENV["AWS_ACCESS_KEY_ID"],
        auth_token: user.mws_access_token,
        aws_secret_access_key: ENV["AWS_SECRET_ACCESS_KEY"]
      )

      response = client.get_report(report.report_id).parse

      columns_to_be_updated = [ :item_name, :item_description, :listing_id ,
                                :price, :item_quantity, :open_date ,
                                :image_url, :product_id_type, :item_note ,
                                :item_condition, :fulfillment_channel ,
                                :status, :vendorasin_id ]

      active_skus = []
      seller_skus = []
      seller_asins = []

      response.each  do |line|

        # Confirm from Usama
        next if line["status"] == 'ITEM_STRANDED'

        seller_sku_data = { 'user_id' => user.id }
        seller_sku = line["seller-sku"].to_s
        seller_sku_data['sku'] = line["seller-sku"].to_s

        item_name = line["item-name"].to_s
        seller_sku_data['item_name'] = line["item-name"].to_s

        item_description = line["item-description"].to_s
        seller_sku_data['item_description'] = line["item-description"].to_s

        listing_id = line["listing-id"].to_s
        seller_sku_data['listing_id'] = line["listing-id"].to_s

        price = line["price"].to_f
        seller_sku_data['price'] = line["price"].to_f

        quantity = line["quantity"].to_i
        seller_sku_data['item_quantity'] = line["quantity"].to_i

        open_date = Time.parse(line["open-date"]) if line["open-date"]
        seller_sku_data['open_date'] = open_date

        image_url = line["image-url"].to_s
        seller_sku_data['image_url'] = line["image-url"].to_s

        product_id_type = line["product-id-type"].to_s
        seller_sku_data['product_id_type'] = line["product-id-type"].to_s

        item_note = line["item-note"].to_s
        seller_sku_data['item_note'] = line["item-note"].to_s

        item_condition = line["item-condition"].to_s
        seller_sku_data['item_condition'] = line["item-condition"].to_s

        asin1 = line["asin1"].to_s
        seller_sku_data['asin'] = asin1
        seller_asins << asin1

        fulfillment_channel = line["fulfillment-channel"].to_s
        seller_sku_data['fulfillment_channel'] = line["fulfillment-channel"].to_s
        ##sku_status should not be set OK for old seller_skus in this report, talk to ASAD
        # seller_sku_data['sku_status'] = "OK"
        seller_sku_data['status'] = line["status"]

        active_skus << seller_sku_data['sku']

        seller_skus << seller_sku_data
      end

      seller_asins = seller_asins.uniq
      # THIS NEED TO BE CHANGED AS IT WILL ALWAYS ASK SKYNET TO FETCH THESE ASINs ON fetched: 0
      seller_asins_hash = seller_asins.uniq.map{ |asin| { asin: asin, fetched: 0, marketplace_id: 'ATVPDKIKX0DER' } }
      Vendorasin.import(seller_asins_hash, on_duplicate_key_ignore: true)
      seller_asins_vendorasin_id_mapping = Vendorasin.where(asin: seller_asins).pluck(:asin, :id).to_h

      seller_skus.each do |seller_sku_record|
        seller_sku_record['vendorasin_id'] = seller_asins_vendorasin_id_mapping[seller_sku_record['asin']]
        seller_sku_record.delete 'asin'
      end

      SellerSku.import seller_skus, on_duplicate_key_update: columns_to_be_updated

      # SellerSku.where(sku: active_skus).map(&:update_filterable_data)

      report.update(report_read_status: "read")

      user.seller_skus.where.not(sku: active_skus).update_all(status: "Archived")

      # Vendoritem.where(vendor_id: vendor_ids).where(seller_sku_id: nil).joins("INNER JOIN seller_skus on vendoritems.vendorasin_id = seller_skus.vendorasin_id").where("seller_skus.status != 'Archived' AND seller_skus.user_id = #{user.id}").update_all("vendoritems.seller_sku_id = seller_skus.id")
    end
  end
end
