class FetchDataFromAmazonService
  def initialize(list_type = "ASIN", list)
    @list_type = list_type.gsub(" ", "")
    @list = list
    @services = [FetchLowestPriceListingService, FetchCompetitivePricingDataService, FetchFeeEstimateService]
  end

  def get_data_from_services
    puts "-=-=-=-=-=-=-=-=-=Start Time #{Time.now} -=-=-=-=-=-=-=-=-"
    @data_hash = {}
    @total_users_with_valid_accounts = User.where(mws_key_valid: true).count
    asins_list = fetch_asins_for_services
    @services.each do |klass|
      @data_arr = []
      Parallel.map(asins_list.each_slice(@total_users_with_valid_accounts), in_threads: 15) { |list|
        user = FetchDataFromAmazonService.set_user_for_client
        @data_arr << klass.new(user, list).get_data
      }
      @data_hash[klass.to_s] = @data_arr.flatten
    end
    return @data_hash

  end

  def fetch_asins_for_services
    data_arr = []
    Parallel.map(@list.each_slice(@total_users_with_valid_accounts), in_threads: 15) { |list|
      user = FetchDataFromAmazonService.set_user_for_client
      client = FetchMatchingProductDataService.new(user, @list_type, list)
      data_arr << client.get_data
    }
    @data_hash["FetchMatchingProductDataService"] = data_arr.flatten
    asins_list = []
    @data_hash["FetchMatchingProductDataService"].each do |datum|
      asins_list << datum["Products"]["Product"]["Identifiers"]["MarketplaceASIN"]["ASIN"] rescue nil
    end
    asins_list.reject(&:blank?)
  end

  def self.set_user_for_client access_type = nil
    users = User.where(mws_key_valid: true)
    users = users.where(access_type => true) if access_type
    users.order("RAND()").first
  end

end
