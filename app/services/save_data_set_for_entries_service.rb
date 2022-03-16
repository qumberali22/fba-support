class SaveDataSetForEntriesService
  def initialize data_set, file_upload_id = nil
    @data_set = data_set
    @file_upload_id = file_upload_id
  end

  def map_data
    vendor_asins = []
    entries = []
    @data_set.keys.each do |report_name|
      columns = []
      if report_name == "FetchMatchingProductDataService"
        @data_set[report_name].each_slice(100).each do |list|
          list.each do |product_data|
            result_data, entry_data = parse_product_data(product_data)
            entries << entry_data
            vendor_asins << result_data
          end
          columns = [:asin, :name, :brand_id, :packagequantity, :product_type_id, :height, :width, :length, :weight, :packageweight, :packageheight, :packagelength, :packagewidth, :salesrank, :upc, :ean, :isbn, :small_image ]

          Entry.import([:id, :asin, :service_status, :status], entries.flatten.reject(&:blank?), on_duplicate_key_update: [:asin, :service_status, :status]) if entries.flatten.reject(&:blank?)

        end
      elsif report_name == "FetchLowestPriceListingService"
        @data_set[report_name].each do |pricing_data_set|
          vendor_asins << parse_pricing_data(pricing_data_set)
        end
        columns = %i[asin marketplace_id totaloffers fbaoffers fbmoffers lowestfbaoffer lowestfbmoffer]
      elsif report_name == "FetchCompetitivePricingDataService"
        @data_set[report_name].each do |competitive_data_set|
          vendor_asins << parse_competitive_data(competitive_data_set)
        end
        columns = %i[asin marketplace_id referenceoffertype referenceoffer reference_offer_type reference_offer
                     isbuyboxfba buyboxprice]
      end
      vendor_asins.flatten.reject(&:blank?).each_slice(100).each do |list|
        Vendorasin.import(columns, list, on_duplicate_key_update: columns - %i[asin marketplace_id])
      end

    end

    return {status: "Processed", items_processed: @data_set.count, vendor_asins: vendor_asins}
  end

  def parse_product_data product_data
    asins_data = []
    entry_array = []
    if product_data["Error"].present?
      entry_array << {id: product_data[:entry_id], asin: nil, service_status: 8, status: 'error'}
      return [asins_data, entry_array]
    end
    asins = [product_data["Products"]["Product"]].flatten
    asins.each do |asin_data|
      asin = asin_data["Identifiers"]["MarketplaceASIN"]["ASIN"]
      entry_array << {id: product_data[:entry_id], asin: asin, service_status: 1, status: 'processing'}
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
      asins_data << { asin: asin,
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
      }
    end
    [asins_data, entry_array]
  end

  def parse_pricing_data pricing_data_set
    price_data = []
    pricing_data_set[:data].each do |pricing_data|
      asin = pricing_data["ASIN"]
      next if pricing_data["Product"].nil? || pricing_data["Product"]["LowestOfferListings"].nil?
      amazon_offers   = ([pricing_data["Product"]["LowestOfferListings"]["LowestOfferListing"]]).flatten
                        .select{|item| item["Qualifiers"]["FulfillmentChannel"] != "Merchant"}
                        .sort_by{|item| item["Price"]["ListingPrice"]["Amount"].to_f}
      merchant_offers = ([pricing_data["Product"]["LowestOfferListings"]["LowestOfferListing"]]).flatten
                        .select{|item| item["Qualifiers"]["FulfillmentChannel"] == "Merchant"}
                        .sort_by{|item| item["Price"]["ListingPrice"]["Amount"].to_f}
      lowestfbaoffer = amazon_offers.first["Price"]["ListingPrice"]["Amount"] rescue 0
      lowestfbmoffer = merchant_offers.first["Price"]["ListingPrice"]["Amount"] rescue 0
      price_data << {asin: asin, marketplace_id: 'ATVPDKIKX0DER', totaloffers: amazon_offers.count + merchant_offers.count, fbaoffers: amazon_offers.count, fbmoffers: merchant_offers.count, lowestfbaoffer: lowestfbaoffer, lowestfbmoffer: lowestfbmoffer}
    end
    price_data
  end

  def parse_competitive_data competitive_data_set
    if competitive_data_set["Error"].present?
      Entry.where(id_value: competitive_data_set["ASIN"]).update_all(status: "error")
      return
    end
    vendor_asin = nil
    asin = competitive_data_set["ASIN"].to_s
    product = competitive_data_set["Product"]
    if product["CompetitivePricing"].present? and product["CompetitivePricing"]["CompetitivePrices"].present?
      competitive_price = [product["CompetitivePricing"]["CompetitivePrices"]["CompetitivePrice"]].flatten
      is_buybox_fba = (competitive_price.select{|item| item["CompetitivePriceId"] == "1"}).first.present?
      reference_offer = if is_buybox_fba
                          (competitive_price.select{|item| item["CompetitivePriceId"] == "1"}.first)
                        else
                          (competitive_price.sort_by{|elem| elem["Price"]["ListingPrice"]["Amount"].to_f}).first
                        end
      reference_offer_type = if (reference_offer["CompetitivePriceId"] == "1")
                               "Buy Box"
                             else
                               "Lowest FBA"
                             end
      reference_offer_type = "#{reference_offer["condition"]} - #{reference_offer_type}"
      vendor_asin = {asin: asin, marketplace_id: 'ATVPDKIKX0DER', referenceoffertype: reference_offer_type, referenceoffer: reference_offer["Price"]["LandedPrice"]["Amount"].to_f, reference_offer_type: reference_offer_type, reference_offer: reference_offer["Price"]["LandedPrice"]["Amount"].to_f,isbuyboxfba: is_buybox_fba, buyboxprice: 0.0}
      competitive_price.each do |item|
        if item["condition"].to_s == "New" and item["CompetitivePriceId"] == "1"
          price = item["Price"]["LandedPrice"]["Amount"].to_f rescue 999999
          vendor_asin[:buyboxprice] = price
        end
      end
    end
    vendor_asin
  end
end
