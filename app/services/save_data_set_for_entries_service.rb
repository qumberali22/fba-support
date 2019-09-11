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
            sales_rank = product_data["Products"]["Product"]["SalesRankings"]["SalesRank"]["Rank"]
            sales_rank_category = product_data["Products"]["Product"]["SalesRankings"]["SalesRank"]["ProductCategoryId"]
            package_quantity = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["PackageQuantity"]
            product_type_name = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ProductTypeName"]
            height = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ItemDimensions"]["Height"]["__content__"]
            width = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ItemDimensions"]["Width"]["__content__"]
            length = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["ItemDimensions"]["Length"]["__content__"]
            weight = product_data["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["PackageDimensions"]["Weight"]["__content__"]
          end
        else
          puts "I will process #{report_name} later"
        end
      end
    end
  end
end
