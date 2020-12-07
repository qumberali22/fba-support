class ReLableSkuWorker < BaseWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker
  sidekiq_options retry: 3
  def perform(relist_model, relist_object_id, vendorasin_id, vendor_id, new_sku)
    begin
      relist_object = Object.const_get(relist_model).find(relist_object_id)
      vendor = Vendor.find_by(id: vendor_id)
      fill_vendorasin([vendorasin_id])
      vendoritem = vendor.vendoritems.new(vendorasin_id: vendorasin_id)
      result = create_sku_from_vendor(vendoritem, new_sku)
      if result[:error_message].present?
        result[:error_message] = result[:error_message][0..240]
        if result[:error_message].include? 'seller account is not approved to offer seller-fulfilled'
          relist_object.update(relist_status: 'Completed', relist_message: result[:error_message], relist_sku: nil, relist_asin: nil)
        else
          relist_object.update(relist_status: 'Error', relist_message: result[:error_message])
          vendoritem.update(seller_sku_id: seller_sku_id)
        end
      else
        relist_object.update(relist_status: 'Completed', relist_message: "Completed Successfully!", relist_sku: nil, relist_asin: nil)
      end
      relist_object.update(storeditem_id: vendoritem.id, relist_status: 'Completed', relist_asin: nil, relist_sku: nil)
    rescue Exception => e
      vendoritem.update(seller_sku_id: seller_sku_id)
      relist_object.update(relist_status: 'Error', relist_message: e.message[0..240])
    end
  end

  def fill_vendorasin(vendorasin_ids)
    refresh_bbp_by_asin(vendorasin_ids)
    refresh_fee_by_asin(vendorasin_ids)
    # refresh_asin_product_adv(vendorasin_ids)
    # refres_estimated_sales(vendorasin_ids)
  end

  def create_sku_from_vendor(vendoritem, sku_title=nil, recreate=false)
    success = true
    result = {
      :status => 200,
      :error_message => "",
      :msg => "OK"
    }
    feed = ""

    user = vendoritem.vendor.user

    unless user.mws_key_valid
      result[:status] = 400
      result[:error_message] = "Please connect your Amazon Account."
      return result
    end

    header = ["sku", "product-id", "product-id-type", "price", "minimum-seller-allowed-price", "maximum-seller-allowed-price", "item-condition", "quantity", "add-delete", "will-ship-internationally", "expedited-shipping", "standard-plus", "item-note", "fulfillment-center-id", "product-tax-code", "handling-time", "merchant_shipping_group_name", "batteries_required", "are_batteries_included", "battery_cell_composition", "battery_type", "number_of_batteries", "battery_weight", "battery_weight_unit_of_measure", "number_of_lithium_ion_cells", "number_of_lithium_metal_cells", "lithium_battery_packaging", "lithium_battery_energy_content", "lithium_battery_energy_content_unit_of_measure", "lithium_battery_weight", "lithium_battery_weight_unit_of_measure", "supplier_declared_dg_hz_regulation1", "supplier_declared_dg_hz_regulation2", "supplier_declared_dg_hz_regulation3", "supplier_declared_dg_hz_regulation4", "supplier_declared_dg_hz_regulation5", "hazmat_united_nations_regulatory_id", "safety_data_sheet_url", "item_weight", "item_weight_unit_of_measure", "item_volume", "item_volume_unit_of_measure", "flash_point", "ghs_classification_class1", "ghs_classification_class2", "ghs_classification_class3", "california-proposition-65-compliance-type", "california-proposition-65-chemical-names1", "california-proposition-65-chemical-names2", "california-proposition-65-chemical-names3", "california-proposition-65-chemical-names4", "california-proposition-65-chemical-names5"]

    header.each_with_index do |head, index|
      feed = (index == 0) ? "#{feed}#{head}" : "#{feed}\t#{head}"
    end
    feed = "#{feed}\n"

    id_type = 1
    creating_list = []
    sku_titles = []

    if sku_title.blank?
      sku_title = "#{user.first_name[0..2]}_#{vendoritem.vendorsku}"
      sku_title = vendoritem.pre_defined_sku unless vendoritem.pre_defined_sku.blank?

      sku_title = "#{sku_title}_#{[*('a'..'z'),*('0'..'9')].shuffle[0,3].join}" if recreate
      count = SellerSku.where('sku like ? or sku = ?', "#{sku_title}-%","#{sku_title}").count + sku_titles.count(sku_title)
      sku_titles << sku_title

      if count > 0
        sku_title = "#{sku_title}-#{count}" + "-#{sku_title}-#{[*('a'..'z'),*('0'..'9')].shuffle[0,4].join}"
        unless SellerSku.find_by(sku: sku_title).nil?
          sku_title = "#{sku_title}-#{[*('a'..'z'),*('0'..'9')].shuffle[0,4].join}"
        end
      end
    end
    sku = user.seller_skus.find_by(vendorasin_id: vendoritem.vendorasin.id, sku: sku_title)

    creating_list << {sku_title: sku_title, asin_id: vendoritem.vendorasin.id}

    bbp = vendoritem.vendorasin.buyboxprice.to_f
    bbp = sku.price if bbp == 0 and sku.present?
    bbp = vendoritem.vendorasin.reference_offer.to_f if bbp == 0
    bbp = vendoritem.vendorasin.lowestfbaoffer.to_f if bbp == 0
    bbp = vendoritem.vendorasin.lowestfbmoffer.to_f if bbp == 0
    bbp = 9999 if bbp == 0
    weight = vendoritem.vendorasin.packageweight.nil? ? 0 : vendoritem.vendorasin.packageweight
    asin = vendoritem.asin.presence || vendoritem.vendorasin.asin
    values = {
      "sku" => sku_title,
      "product-id" => asin,
      "product-id-type" => id_type,
      "price" => bbp,
      "minimum-seller-allowed-price" => bbp-0.1,
      "maximum-seller-allowed-price" => bbp+1000,
      "item-condition" => 11,
      "add-delete" => 'a',
      "fulfillment-center-id" => "AMAZON_NA",
      "batteries_required" => "FALSE",
      "supplier_declared_dg_hz_regulation1" => "unknown",
      "item_weight" => weight,
      "item_weight_unit_of_measure" => "KG"
    }
    header.each_with_index do |head, index|
      feed = (index == 0) ? "#{feed}#{values[head]}" : "#{feed}\t#{values[head]}"
    end
    feed = "#{feed}\n"

    if creating_list.count == 0
        result[:status] = 200
        result[:msg] = "There is no  new SellerSku."
        return result
    end
    if Rails.env.production? || Rails.env.staging?
      client = MWS.feeds(marketplace: user.mws_market_place_id,
      merchant_id: user.seller_id,
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: user.mws_access_token,
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'])

      begin
        submit_result = client.submit_feed(feed, '_POST_FLAT_FILE_INVLOADER_DATA_').parse
      rescue Peddler::Errors::AccessDenied => error
        result[:status] = 503;
        result[:error_message] = "Access to Feeds.SubmitFeed is denied."
        return result
      rescue Exception => error
        result[:status] = 500;
        result[:error_message] = error.to_s
        return result
      end

      feed_submission_id = submit_result["FeedSubmissionInfo"]["FeedSubmissionId"]
      puts "feed_submission_id"
      puts feed_submission_id
      tried = 1
      retries = 5
      error_list = []
      error_message = ""
      success = false
      loop do
          begin
              break if tried > 5 || success
              feed_result = client.get_feed_submission_result(feed_submission_id)
              if feed_result.valid?
                  success = true
                  summary = feed_result.summary
                  lines = summary.split("\n")

                  records = lines[1].split("\t")
                  total = records.last.to_i

                  records = lines[2].split("\t")
                  successful = records.last.to_i

                  if total > successful
                      contents = feed_result.content
                      lines = contents.split("\n")
                      lines[1..-1].each do |line|
                          records = line.split("\t")
                          sku = records[1].to_s
                          error_type = records[3].to_s
                          error_msg = records[4].to_s
                          if error_type == "Error"
                              error_message = "#{error_message}#{sku}: #{error_msg}\n"
                              puts "sku_feed#{error_message}"
                          end
                          error_list << sku
                      end
                  end

                  break
              else
                  sleep(tried * 30)
                  tried = tried + 1
              end
          rescue => error
            tried += 1
            if tried < retries
                puts tried
                sleep(tried * 30)
                retry
            end
            result[:status] = 500;
            error_message = error.to_s
            return result
          end
      end
    else
        error_list = []
    end
    if success
      creating_list.each do |item|
        if !(error_list.include? item[:sku_title]) || (error_message.include? 'seller account is not approved to offer seller-fulfilled')
          new_sku = user.seller_skus.where(sku: item[:sku_title]).first_or_create
          new_sku.update(vendorasin_id: item[:asin_id])
          vendoritem.seller_sku_id = new_sku.id
          vendoritem.save
        end
      end
    end
    result[:error_message] = error_message
    return result
  end
end
