class BaseWorker

  REQUEST_URI = "/onca/xml"

  def refresh_fee_by_asin(ids)
    count = ids.length
    client = MWS.products(marketplace: ENV['MARKETPLACE_ID'],
      merchant_id: ENV['MERCHANT_ID'],
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: ENV['MWSAuthToken'],
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'])
    start = 0
    i = 0
    while start < count
      asins = Vendorasin.where(id: ids).distinct(:asin).offset(start).limit(20)
      fee_params = []
      asins.each do |asin|
        fee_param = {
          marketplace_id: ENV['MARKETPLACE_ID'],
          id_type: 'ASIN',
          id_value: asin.asin,
          identifier: "request#{i}",
          is_amazon_fulfilled: true,
          price_to_estimate_fees: {
            listing_price: {
              currency_code: 'USD',
              amount: asin.buyboxprice.to_f
            },
            shipping: {
              currency_code: 'USD',
              amount: 0
            },
            points: {
              points_number: 0
            }
          }
        }
        fee_params << fee_param
        i += 1
      end
      result = client.get_my_fees_estimate(fee_params).parse
      if result['FeesEstimateResultList']['FeesEstimateResult']
        fees_estimates = [result['FeesEstimateResultList']['FeesEstimateResult']].flatten
        fees_estimates.each do |fee_estimate|
          if fee_estimate['Status'] == 'Success'
            total_fee = fee_estimate['FeesEstimate']['TotalFeesEstimate']['Amount']
            if fee_estimate['FeesEstimateIdentifier']['IdValue']
              vendor_asin = Vendorasin.find_by(asin: fee_estimate['FeesEstimateIdentifier']['IdValue'].to_s)
              fee_details = [fee_estimate["FeesEstimate"]["FeeDetailList"]["FeeDetail"]].flatten
              fee_details.each do |fee_detail|
                if fee_detail["FeeType"] == "ReferralFee"
                  commissionpct ||= (fee_detail["FeeAmount"]["Amount"].to_f / vendor_asin.buyboxprice.to_f) * 100
                  commissiionfee ||= fee_detail["FeeAmount"]["Amount"]
                  vendor_asin.update(commissionpct: commissionpct, commissiionfee: commissiionfee)
                elsif fee_detail["FeeType"] == "VariableClosingFee"
                  variableclosingfee ||= fee_detail["FeeAmount"]["Amount"]
                  vendor_asin.update(variableclosingfee: variableclosingfee)
                elsif fee_detail["FeeType"] == "FBAFees"
                  fba_fee ||= fee_detail["FeeAmount"]["Amount"]
                  vendor_asin.update(fbafee: fba_fee)
                end
              end
            end
          end
        end
      end

      start += 20
    end
  end

  def refresh_bbp_by_asin(ids)
    count = ids.length
    if count == 0
      return
    end

    client = MWS.products(marketplace: ENV['MARKETPLACE_ID'],
      merchant_id: ENV['MERCHANT_ID'],
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: ENV['MWSAuthToken'],
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'])
    start = 0
    missing_asin_list = []
    while start < count
      asin_list = []
      competive_prices = []
      asins = Vendorasin.where(id: ids).distinct(:asin).offset(start).limit(20)
      asins.each do |asin|
        asin_list << asin.asin
      end
      result = client.get_competitive_pricing_for_asin(ENV['MARKETPLACE_ID'], asin_list).parse
      if result.kind_of?(Array)
        competive_prices = result
      else
        competive_prices << result
      end
      competive_prices.each do |competive_price|
        unless competive_price["status"].to_s == "Success"
          next
        end
        asin_str = competive_price["ASIN"].to_s
        asin = Vendorasin.find_by(asin: asin_str)

        product = competive_price["Product"]
        competitive_pricing = product["CompetitivePricing"]
        competitive_prices = competitive_pricing["CompetitivePrices"]

        if competitive_prices.nil?
          missing_asin_list << asin_str
          next
        end
        competitive_price = competitive_prices["CompetitivePrice"]

        if competitive_price.kind_of?(Array)
          competitive_price.each do |item|
            if item["condition"].to_s == "New"
              price = item["Price"]
              asin.buyboxprice = price["LandedPrice"]["Amount"].to_f
              asin.save
            end
          end
        else
          if competitive_price["condition"].to_s == "New"
            price = competitive_price["Price"]
            asin.buyboxprice = price["LandedPrice"]["Amount"].to_f
            asin.save
          end
        end
      end
      start += 20
    end
    if missing_asin_list.size > 0
      missing_asin_list.each_slice (20) do |asin_list|
        lowest_offers = []
        result = client.get_lowest_offer_listings_for_asin(ENV['MARKETPLACE_ID'], asin_list, {:item_condition => "New"}).parse
        lowest_offers = [result].flatten(1)

        lowest_offers.each do |lowest_offer|
          asin_str = lowest_offer["ASIN"].to_s
          asin = Vendorasin.find_by(asin: asin_str)
          product = lowest_offer["Product"]
          lowest_offer_listings = product["LowestOfferListings"]
          next if lowest_offer_listings.nil?
          offers = [lowest_offer_listings["LowestOfferListing"]].flatten(1)
          bbp = 999999.99
          offers.each do |offer|
            list_price = offer["Price"]
            next if list_price.nil?
            list_price = list_price["LandedPrice"]["Amount"].to_f
            bbp = list_price if bbp > list_price
            asin.update(buyboxprice: bbp) if bbp < 999999.99
          end
        end
      end
    end
  end


  def refresh_asin_product_adv(ids)
    count = ids.count
    start = 0;
    while start < count
      asins = Vendorasin.where(id: ids).distinct(:asin).offset(start).limit(20)
      asin_string = ""
      asins.each do |asin|
        asin_string = "#{asin_string}#{asin.asin},"
      end
      asin_string.chomp(",")
      data = {
        "Service" => "AWSECommerceService",
        "Operation" => "ItemLookup",
        "AWSAccessKeyId" => ENV["ACCESS_KEY_ID"],
        "AssociateTag" => "wraithco-20",
        "ItemId" => asin_string,
        "IdType" => "ASIN",
        "ResponseGroup" => "Images,ItemAttributes,Offers,Large"
      }

      data["Timestamp"] = Time.now.gmtime.iso8601 if !data.key?("Timestamp")
      canonical_query_string = data.sort.collect do |key, value|
        [URI.escape(key.to_s, Regexp.new("[^#{URI::PATTERN::UNRESERVED}]")), URI.escape(value.to_s, Regexp.new("[^#{URI::PATTERN::UNRESERVED}]"))].join('=')
      end.join('&')
      string_to_sign = "GET\n#{ENV['ENDPOINT']}\n#{REQUEST_URI}\n#{canonical_query_string}"
      signature = Base64.encode64(OpenSSL::HMAC.digest(OpenSSL::Digest.new('sha256'), ENV['SECRET_KEY'], string_to_sign)).strip()
      request_url = "https://#{ENV['ENDPOINT']}#{REQUEST_URI}?#{canonical_query_string}&Signature=#{URI.escape(signature, Regexp.new("[^#{URI::PATTERN::UNRESERVED}]"))}"
      xml_str = HTTParty.get(request_url)
      item_lookup_response = xml_str.parsed_response["ItemLookupResponse"]

      unless item_lookup_response.nil?
        items = item_lookup_response["Items"]
        request = items["Request"]
        if request["IsValid"].downcase != "TRUE".downcase
          return false
        end
        errors = items["Errors"]
        unless errors.nil?
          errors["Error"].each do |error|
            unless error["Message"].nil?
              unless error["Message"].to_s.index("not a valid value").nil?
                arr = error["Message"].to_s.split(" ")
                invalid_asin = arr[0]
                asin = Vendorasin.find_by(asin: invalid_asin)
                unless asin.nil?
                  asin.invalidid = true
                  asin.save
                end
              end
            end
          end
        end

        unless items["Item"].nil?
          if items["Item"].kind_of?(Array)
            items["Item"].each do |item|
              update_asin(item)
            end
          else
            item = items["Item"]
            update_asin(item)
          end

        end
      end
      start += 20
    end
  end

  def refres_estimated_sales(ids)
    asins = Vendorasin.where(id: ids).map(&:asin)
    thread_size = asins.count < 16 ? asins.count : 16
    EstimateSale.new(asins, thread_size, true).start
  end

  def update_asin(item)
    asin_str = item["ASIN"].to_s
    asin = Vendorasin.where(:asin => asin_str).first_or_create
    url = "";
    if item["ImageSets"].present?
      images_array = [item["ImageSets"]["ImageSet"]].flatten
      image_info = images_array.first
    else
      image_info = item
    end

    if image_info["SmallImage"]
      url = image_info["SmallImage"]["URL"].to_s unless image_info["SmallImage"]["URL"].blank?
      url.sub! 'images-na.ssl-images-amazon.com', 'ecx.wraithco.com'
      url.sub! 'https://', 'http://'
      asin.small_image = url unless url.blank?
    end

    if image_info["MediumImage"]
      url = "";
      url = image_info["MediumImage"]["URL"].to_s unless image_info["MediumImage"]["URL"].blank?
      url.sub! 'images-na.ssl-images-amazon.com', 'ecx.wraithco.com'
      url.sub! 'https://', 'http://'
      asin.medium_image = url unless url.blank?
    end

    if image_info["LargeImage"]
      url = "";
      url = image_info["LargeImage"]["URL"].to_s unless image_info["LargeImage"]["URL"].blank?
      url.sub! 'images-na.ssl-images-amazon.com', 'ecx.wraithco.com'
      url.sub! 'https://', 'http://'
      asin.large_image = url unless url.blank?
    end

    item_attributes = item["ItemAttributes"]

    brandtext = item_attributes["Brand"].to_s
    brand = Brand.where(:name => brandtext).first_or_create
    asin.brand_id = brand.id

    item_dimensions = item_attributes["ItemDimensions"]
    unless item_dimensions.nil?
      asin.height = item_dimensions["Height"]["__content__"].to_f / 100 if item_dimensions["Height"]
      asin.length = item_dimensions["Length"]["__content__"].to_f / 100 if item_dimensions["Length"]
      asin.weight = item_dimensions["Weight"]["__content__"].to_f / 100 if item_dimensions["Weight"]
      asin.width = item_dimensions["Width"]["__content__"].to_f / 100 if item_dimensions["Width"]
    end


    asin.manufacturer = item_attributes["Manufacturer"].to_s
    asin.manufacturer_minimum_age = item_attributes["ManufacturerMinimumAge"]["__content__"].to_i if item_attributes["ManufacturerMinimumAge"]

    package_dimensions = item_attributes["PackageDimensions"]
    unless package_dimensions.nil?
      asin.packageheight = package_dimensions["Height"]["__content__"].to_f / 100 if package_dimensions["Height"]
      asin.packagelength = package_dimensions["Length"]["__content__"].to_f / 100 if package_dimensions["Length"]
      asin.packageweight = package_dimensions["Weight"]["__content__"].to_f / 100 if package_dimensions["Weight"]
      asin.packagewidth = package_dimensions["Width"]["__content__"].to_f / 100 if package_dimensions["Width"]
    end


    productgroup = ProductGroup.where(:name => item_attributes["ProductGroup"].to_s).first_or_create
    asin.product_groups_id= productgroup.id

    offer_summary = item["OfferSummary"]
    bbp = 0
    unless offer_summary.nil?
      lowest_new_price = offer_summary["LowestNewPrice"]
      unless lowest_new_price.nil?
        bbp = lowest_new_price["Amount"].to_f / 100
      end
    end
    offers = item["Offers"]

    bbp =  parse_offer_bbp(offers)
    if bbp > 0
      asin.buyboxprice = bbp
    end

    browse_nodes = item["BrowseNodes"]
    unless browse_nodes.nil?
      category = get_category(browse_nodes)
      asin.outer_category = category[:outer_category]
      asin.outer_category_id = category[:outer_category_id]
      asin.inner_category = category[:inner_category]
      asin.inner_category_id = category[:inner_category_id]
    end
    asin.save
  end

  def get_category(nodes)
    category = {
      outer_category: "",
      outer_category_id: "",
      inner_category: "",
      inner_category_id: ""
    }
    browse_nodes = nodes["BrowseNode"]
    unless browse_nodes.nil?
      if browse_nodes.kind_of?(Array)
        browse_nodes.each do |browse_node|
          r = browse_node
          while r["Ancestors"]
            r = r["Ancestors"]["BrowseNode"]
            if r["Ancestors"].nil? && r["Name"] && r ["BrowseNodeId"]
              category[:outer_category] = r["Name"].to_s
              category[:outer_category_id] = r["BrowseNodeId"].to_s
            end
          end
        end

        browse_nodes.each do |browse_node|
          category[:inner_category] = browse_node["Name"].to_s
          category[:inner_category_id] = browse_node["BrowseNodeId"].to_s
          break
        end
      else
        r = browse_nodes
        while r["Ancestors"]
          r = r["Ancestors"]["BrowseNode"]
          if r["Ancestors"].nil? && r["Name"] && r ["BrowseNodeId"]
            category[:outer_category] = r["Name"].to_s
            category[:outer_category_id] = r["BrowseNodeId"].to_s
          end
        end

        category[:inner_category] = browse_nodes["Name"].to_s
        category[:inner_category_id] = browse_nodes["BrowseNodeId"].to_s
      end
    end
    return category
  end

  def parse_offer_bbp(offers)
    bbp = 0
    unless offers.nil?
      offer = offers["Offer"]
      unless offer.nil?
        if offer.kind_of?(Array)
          offer_listing = offer[0]["OfferListing"]
          unless offer_listing.nil?
            bbp = offer_listing["Price"]["Amount"].to_f / 100
          end
        else
          offer_listing = offer["OfferListing"]
          unless offer_listing.nil?
            bbp = offer_listing["Price"]["Amount"].to_f / 100
          end
        end
      end
    end
    return bbp
  end

  def create_skus_from_vendor(ids, relist_object, sku_title=nil, recreate=false)
    success = true
    result = {
      :status => 200,
      :error_message => "",
      :msg => "OK"
    }
    vendoritems = Vendoritem.where(id: ids).left_outer_joins(:seller_sku).where("seller_skus.id is null")

    if vendoritems.count  == 0
      result[:status] = 200
      result[:error_message] = "Please select the valid items."
      return result
    end
    feed = ""

    user = vendoritems.first.vendor.user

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

    vendoritems.each do |vendoritem|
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
        relist_object.update(relist_sku: sku_title)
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
    end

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
          relist_object.update(seller_sku_id: new_sku.id) if relist_object.class.name == "FbaRemovalShipment"
          new_sku.update(vendorasin_id: item[:asin_id])
          vendoritems.where(vendorasin_id: item[:asin_id]).each do |vi|
            vi.seller_sku_id = new_sku.id
            vi.save
          end
        end
      end
    end
    result[:error_message] = error_message
    return result
  end

  def parse_product_data product_data
    asins_data = []
    asins = [product_data["Products"]["Product"]].flatten
    asins.each do |asin_data|
      asin = asin_data["Identifiers"]["MarketplaceASIN"]["ASIN"]
      if product_data["IdType"] == "UPC"
        upc = product_data["Id"]
      elsif product_data["IdType"] == "EAN"
        ean = product_data["Id"]
      elsif product_data["IdType"] == "ISBN"
        isbn = product_data["Id"]
      end

      title = asin_data["AttributeSets"]["ItemAttributes"]["Title"]
      price = asin_data["AttributeSets"]["ItemAttributes"]["ListPrice"]["Amount"] rescue 0
      brand_str = asin_data["AttributeSets"]["ItemAttributes"]["Brand"]
      brand = Brand.find_or_create_by(name: brand_str)
      if asin_data["SalesRankings"].present?
        sales_rank_arr = [asin_data["SalesRankings"]["SalesRank"]].flatten
        sales_rank = sales_rank_arr.first["Rank"]
        sales_rank_category = sales_rank_arr.first["ProductCategoryId"]
      else
        sales_rank = 0
        sales_rank_category = ""
      end
      package_quantity = asin_data["AttributeSets"]["ItemAttributes"]["PackageQuantity"].presence || 1
      product_type_name = asin_data["AttributeSets"]["ItemAttributes"]["ProductTypeName"]
      product_type = ProductType.find_or_create_by(name: product_type_name)
      height = asin_data["AttributeSets"]["ItemAttributes"]["ItemDimensions"]["Height"]["__content__"] rescue 0
      width = asin_data["AttributeSets"]["ItemAttributes"]["ItemDimensions"]["Width"]["__content__"] rescue 0
      length = asin_data["AttributeSets"]["ItemAttributes"]["ItemDimensions"]["Length"]["__content__"] rescue 0
      weight = asin_data["AttributeSets"]["ItemAttributes"]["ItemDimensions"]["Weight"]["__content__"] rescue 0
      package_weight = asin_data["AttributeSets"]["ItemAttributes"]["PackageDimensions"]["Weight"]["__content__"] rescue 0
      package_height = asin_data["AttributeSets"]["ItemAttributes"]["PackageDimensions"]["Height"]["__content__"] rescue 0
      package_length = asin_data["AttributeSets"]["ItemAttributes"]["PackageDimensions"]["Length"]["__content__"] rescue 0
      package_width = asin_data["AttributeSets"]["ItemAttributes"]["PackageDimensions"]["Width"]["__content__"] rescue 0
      small_image = asin_data["AttributeSets"]["ItemAttributes"]["SmallImage"]["URL"] rescue ""
      vendorasin = Vendorasin.where(asin: asin).first_or_create
      vendorasin.update({
        name: title,
        brand_id: brand.id,
        packagequantity: package_quantity.to_i > 30000 ? 30000 : package_quantity.to_i,
        product_type_id: product_type.id,
        height: height,
        width: width,
        length: length,
        weight: weight,
        packageweight: package_weight,
        packageheight: package_height,
        packagelength: package_length,
        packagewidth: package_width,
        salesrank: sales_rank,
        upc: upc,
        ean: ean,
        isbn: isbn,
        small_image: small_image
      })
    end
  end

end
