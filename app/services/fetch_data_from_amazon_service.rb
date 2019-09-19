class FetchDataFromAmazonService
  def initialize(list_type = "ASIN", list)
    puts "3"
    @list_type = list_type.gsub(" ", "")
    @list = list
  end

  def get_data_from_services(services)
    puts "4"
    @data_hash = {}
    puts "5"
    @total_users_with_valid_accounts = User.where(mws_key_valid: true).count
    puts "6"
    if services.include?(FetchFeeEstimateService)
      asins_list = @list
    else
      asins_list = fetch_asins_for_services
    end
    services.each do |klass|
      puts klass.to_s
      @data_arr = []
      Parallel.map(asins_list.each_slice(@total_users_with_valid_accounts), in_threads: 20) { |list|
        user = User.set_user_for_client
        @data_arr << klass.new(user, list).get_data
      }
      @data_hash[klass.to_s] = @data_arr.flatten
    end
    return {data: @data_hash, asins_list: asins_list}
  end

  def fetch_asins_for_services
    @current_data_arr = []
    @koi_b = []
    Parallel.map(@list.each_slice(@total_users_with_valid_accounts), in_threads: 20) { |list|
      user = User.set_user_for_client
      @current_data_arr << FetchMatchingProductDataService.new(user, @list_type, list).get_data
    }
    @data_hash["FetchMatchingProductDataService"] = @current_data_arr.flatten
    asins_list = []
    @data_hash["FetchMatchingProductDataService"].each do |datum|
      asins_list << datum["Products"]["Product"]["Identifiers"]["MarketplaceASIN"]["ASIN"] rescue nil
    end
    asins_list.reject(&:blank?)
  end



end
