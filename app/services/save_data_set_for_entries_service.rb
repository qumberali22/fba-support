class SaveDataSetForEntriesService
  def initialize data_set
    @data_set = data_set
  end

  def map_data
    @data_set.each do |datum|
      datum.keys.each do |report_name|
        if report_name == "FetchMatchingProductDataService"
          datum[report_name].each do |product_data|
            asin = product_data["Products"]["Product"]["Identifiers"]["MarketplaceASIN"]["ASIN"]
            title = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["Title"]
            price = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ListPrice"]["Amount"]
            brand = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["Brand"]
            # sales_rank = product_data["Products"]["Product"]["SalesRankings"]["SalesRank"]["Rank"]
            # sales_rank_category = product_data["Products"]["Product"]["SalesRankings"]["SalesRank"]["ProductCategoryId"]
            package_quantity = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["PackageQuantity"]
            product_type_name = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ProductTypeName"]
            height = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ItemDimensions"]["Height"]["__content__"]
            width = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ItemDimensions"]["Width"]["__content__"]
            length = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ItemDimensions"]["Length"]["__content__"]
            weight = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["PackageDimensions"]["Weight"]["__content__"]
            puts "-=-=-=-=-=-=-=-=-=-=-=-="
            puts ""
            puts ({asin: asin, title: title, price: price, brand: brand, package_quantity: package_quantity, product_type_name: product_type_name, height: height, width: width, length: length, weight: weight})
            puts ""
            puts "-=-=-=-=-=-=-=-=-=-=-=-=-=-"
          end
        elsif report_name == "FetchLowestPriceListingService"
          datum[report_name].each do |pricing_data_set|
            pricing_data_set[:data].each do |pricing_data|
              amazon_offers   = pricing_data["Product"]["LowestOfferListings"]["LowestOfferListing"]
                                .select{|item| item["Qualifiers"]["FulfillmentChannel"] != "Merchant"}
                                .sort_by{|item| item["Price"]["ListingPrice"]["Amount"].to_f}
              merchant_offers = pricing_data["Product"]["LowestOfferListings"]["LowestOfferListing"]
                                .select{|item| item["Qualifiers"]["FulfillmentChannel"] == "Merchant"}
                                .sort_by{|item| item["Price"]["ListingPrice"]["Amount"].to_f}
              puts ({asin: pricing_data["ASIN"],
                     total_offers: pricing_data["Product"]["LowestOfferListings"]["LowestOfferListing"].count,
                     total_fba_offers: amazon_offers.count,
                     total_fbm_offers: merchant_offers.count,
                     lowest_fbm_offer: merchant_offers.first["Price"]["ListingPrice"]["Amount"],
                     lowest_fba_offer: amazon_offers.first["Price"]["ListingPrice"]["Amount"]})
              puts "**************************************************************"
            end
          end
        elsif report_name == "FetchCompetitivePricingDataService"
          datum[report_name].each do |competitive_data_set|
            asin = competitive_data_set["ASIN"].to_s
            product = competitive_data_set["Product"]
            competitive_price = [product["CompetitivePricing"]["CompetitivePrices"]["CompetitivePrice"]].flatten
            competitive_price.each do |item|
              if item["condition"].to_s == "New"
                price = item["Price"]["LandedPrice"]["Amount"].to_f
                puts "BUY BOX PRICE FOR #{asin} >>>>>>> #{price}"
                # asin.buyboxprice = price["LandedPrice"]["Amount"].to_f
                # asin.save
              end
            end
          end
        end
      end
    end
    return "I am return"
  end
end
