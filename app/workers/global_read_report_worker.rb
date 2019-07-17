require 'peddler'
class GlobalReadReportWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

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
      report = user.mws_report_requests.readable_listed.where(report_type: '_GET_MERCHANT_LISTINGS_ALL_DATA_').last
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
          sku_ids = []
          new_asin_ids = []
          response.each  do |line|
            seller_sku = line["seller-sku"].to_s
            new_sku = user.seller_skus.find_by(:sku => seller_sku)
            newly_created = false
            if new_sku.nil?
              puts "new SKU #{seller_sku}"
              newly_created = true
              new_sku = user.seller_skus.create(:sku => seller_sku)
            else
              if new_sku.user_id != user.id
                puts "Dup_SKU #{user.id} #{seller_sku}"
                next
              end
            end
            next if new_sku.status == "ITEM_STRANDED"

            item_name = line["item-name"].to_s
            new_sku.item_name = item_name

            item_description = line["item-description"].to_s
            new_sku.item_description = item_description

            listing_id = line["listing-id"].to_s
            new_sku.listing_id = listing_id


            price=line["price"].to_f
            new_sku.price = price

            quantity= line["quantity"].to_i
            new_sku.item_quantity = quantity

            open_date = Time.parse(line["open-date"])
            new_sku.open_date = open_date

            image_url = line["image-url"].to_s
            new_sku.item_name = item_name

            product_id_type = line["product-id-type"].to_s
            new_sku.product_id_type = product_id_type

            item_note = line["item-note"].to_s
            new_sku.item_note = item_note

            item_condition = line["item-condition"].to_s
            new_sku.item_condition = item_condition

            asin1=line["asin1"].to_s
            asin =  Vendorasin.find_by(:asin => asin1)
            if asin.nil?
              asin = Vendorasin.create({asin: asin1, fetched: 0})
            end
            new_sku.vendorasin_id = asin.id

            fulfillment_channel = line["fulfillment-channel"].to_s
            new_sku.fulfillment_channel = fulfillment_channel


            new_sku.sku_status = "OK"
            new_sku.status = line["status"]
            new_sku.save
            sku_ids << new_sku.id
            if newly_created
              puts "#{new_sku.sku} newly added"
              new_asin_ids << asin.id

            end
            report.report_read_status = "read"
            report.save

            skus_to_be_archived = user.seller_skus.where.not(id: sku_ids)
            skus_to_be_archived.update_all(status: "Archived")
            # Not remove the archived sku for stranded item
            # Vendoritem.where(vendor_id: vendor_ids).where.not(seller_sku_id: sku_ids).update_all(:seller_sku_id => nil)
            # user.seller_skus.where.not(id: sku_ids).delete_all
            # Vendoritem.where(vendor_id: vendor_ids).where(vendorasin_id: new_asin_ids).joins("INNER JOIN seller_skus on vendoritems.vendorasin_id = seller_skus.vendorasin_id").update_all("vendoritems.seller_sku_id = seller_skus.id")

            Vendoritem.where(vendor_id: vendor_ids).joins("INNER JOIN seller_skus on vendoritems.vendorasin_id = seller_skus.vendorasin_id").where("seller_skus.user_id = #{user.id}").update_all("vendoritems.seller_sku_id = seller_skus.id")
          end
        rescue Exception => error
          puts error
        end
      end
    end
  end
