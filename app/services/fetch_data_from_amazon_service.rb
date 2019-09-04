class FetchDataFromAmazonService
  def initialize(list_type = "ASIN", list)
    @list_type = list_type
    @list = list
    @services = [FetchMatchingProductDataService, FetchLowestPriceListingService, FetchCompetitivePricingDataService]
  end

  def get_data_from_services
    data_hash = {}

    @services.each do |klass|
       user = FetchDataFromAmazonService.set_user_for_client
       data_hash[klass.to_s] = klass.new(user, @list_type, @list).get_data
    end

    # Estimate will be called with BuyBoxPrice called always,
    # So no need to call this maybe and refresh will do the work
    # user = FetchDataFromAmazonService.set_user_for_client
    # fee_estimate_data = FetchFeeEstimateService.new(user, @list_type, @list).get_data
    return data_hash
  end


  def self.set_user_for_client
    User.where(mws_key_valid: true).order("RAND()").first
  end

end
