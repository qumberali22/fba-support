class SaveDataSetForEntriesService
  def initialize data_set
    @data_set = data_set
  end

  def map_data
    @data_set.each do |datum|
      datum.keys.each do |report_name|
        if report_name == "FetchMatchingProductDataService"
          datum[report_name].each do |product_data|
            if product_data["Error"].present?
              Entry.where(id_value: product_data["Id"]).update_all(status: "error")
              next
            end
            asin = product_data["Products"]["Product"]["Identifiers"]["MarketplaceASIN"]["ASIN"]
            vendor_asin = Vendorasin.find_or_create_by(asin: asin)
            title = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["Title"]
            price = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ListPrice"]["Amount"] rescue 0
            brand_str = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["Brand"]
            brand = Brand.find_or_create_by(name: brand_str)
            if product_data["Products"]["Product"]["SalesRankings"].present?
              sales_rank_arr = [product_data["Products"]["Product"]["SalesRankings"]["SalesRank"]].flatten
              sales_rank = sales_rank_arr.first["Rank"]
              sales_rank_category = sales_rank_arr.first["ProductCategoryId"]
            else
              sales_rank = 0
              sales_rank_category = ""
            end
            package_quantity = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["PackageQuantity"]
            product_type_name = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ProductTypeName"]
            product_type = ProductType.find_or_create_by(name: product_type_name)
            height = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ItemDimensions"]["Height"]["__content__"] rescue 0
            width = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ItemDimensions"]["Width"]["__content__"] rescue 0
            length = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ItemDimensions"]["Length"]["__content__"] rescue 0
            weight = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ItemDimensions"]["Weight"]["__content__"] rescue 0
            package_weight = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["PackageDimensions"]["Weight"]["__content__"] rescue 0
            package_height = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["PackageDimensions"]["Height"]["__content__"] rescue 0
            package_length = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["PackageDimensions"]["Length"]["__content__"] rescue 0
            package_width = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["PackageDimensions"]["Width"]["__content__"] rescue 0
            vendor_asin.update(
              name: title,
              brand_id: brand.id,
              packagequantity: package_quantity,
              product_type_id: product_type.id,
              height: height,
              width: width,
              length: length,
              weight: weight,
              packageweight: package_weight,
              packageheight: package_height,
              packagelength: package_length,
              packagewidth: package_width
            )
          end
        elsif report_name == "FetchLowestPriceListingService"
          datum[report_name].each do |pricing_data_set|
            pricing_data_set[:data].each do |pricing_data|
              asin = pricing_data["ASIN"]
              next if pricing_data["Product"]["LowestOfferListings"].nil?
              amazon_offers   = ([pricing_data["Product"]["LowestOfferListings"]["LowestOfferListing"]]).flatten
                                .select{|item| item["Qualifiers"]["FulfillmentChannel"] != "Merchant"}
                                .sort_by{|item| item["Price"]["ListingPrice"]["Amount"].to_f}
              merchant_offers = ([pricing_data["Product"]["LowestOfferListings"]["LowestOfferListing"]]).flatten
                                .select{|item| item["Qualifiers"]["FulfillmentChannel"] == "Merchant"}
                                .sort_by{|item| item["Price"]["ListingPrice"]["Amount"].to_f}
              vendor_asin = Vendorasin.find_or_create_by(asin: asin)
              lowestfbaoffer = amazon_offers.first["Price"]["ListingPrice"]["Amount"] rescue 0
              lowestfbmoffer = merchant_offers.first["Price"]["ListingPrice"]["Amount"] rescue 0
              vendor_asin.update(
                totaloffers: pricing_data["Product"]["LowestOfferListings"]["LowestOfferListing"].count,
                fbaoffers: amazon_offers.count,
                fbmoffers: merchant_offers.count,
                lowestfbaoffer: lowestfbaoffer,
                lowestfbmoffer: lowestfbmoffer
              )
            end
          end
        elsif report_name == "FetchCompetitivePricingDataService"
          datum[report_name].each do |competitive_data_set|
            if competitive_data_set["Error"].present?
              Entry.where(id_value: competitive_data_set["ASIN"]).update_all(status: "error")
              next
            end
            asin = competitive_data_set["ASIN"].to_s
            product = competitive_data_set["Product"]
            if product["CompetitivePricing"].present? and product["CompetitivePricing"]["CompetitivePrices"].present?
              competitive_price = [product["CompetitivePricing"]["CompetitivePrices"]["CompetitivePrice"]].flatten
              competitive_price.each do |item|
                if item["condition"].to_s == "New" and item["CompetitivePriceId"] == "1"
                  price = item["Price"]["LandedPrice"]["Amount"].to_f rescue 999999
                  vendor_asin = Vendorasin.find_or_create_by(asin: asin)
                  vendor_asin.update(buyboxprice: price)
                end
              end
            else
              puts "COMPETITIVE PRICES NOT PRESENT FOR #{asin}"
            end
          end
        end
      end
    end
    return "I am return"
  end
end
