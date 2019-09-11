class FetchDataFromAmazonService
  def initialize(list_type = "ASIN", list)
    @list_type = list_type
    @list = list
    @services = [FetchMatchingProductDataService, FetchLowestPriceListingService, FetchCompetitivePricingDataService]
  end

  def get_data_from_services
    puts "-=-=-=-=-=-=-=-=-=Start Time #{Time.now} -=-=-=-=-=-=-=-=-"
    data_hash = {}
    total_users_with_valid_accounts = User.where(mws_key_valid: true).count
    @services.each do |klass|
      data_arr = []
      Parallel.map(@list.each_slice(total_users_with_valid_accounts), in_threads: 10) { |list|
        user = FetchDataFromAmazonService.set_user_for_client
        data_arr << klass.new(user, @list_type, list).get_data
      }
      data_hash[klass.to_s] = data_arr.flatten
    end
    puts "-=-=-=-=-=-=-=-=-= End Time #{Time.now} -=-=-=-=-=-=-=-=-"
    # Estimate will be called with BuyBoxPrice called always,
    # So no need to call this maybe and refresh will do the work
    # user = FetchDataFromAmazonService.set_user_for_client
    # fee_estimate_data = FetchFeeEstimateService.new(user, @list_type, @list).get_data
    return data_hash
  end


  def self.set_user_for_client access_type = nil
    users = User.where(mws_key_valid: true)
    users = users.where("#{access_type}" => true) if access_type
    users.order("RAND()").first
  end

end
