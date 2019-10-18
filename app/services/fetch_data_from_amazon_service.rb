class FetchDataFromAmazonService
  def initialize(file_upload, list_type = "ASIN", list)
    @list_type = list_type.gsub(" ", "")
    @list = list
    @file_upload = file_upload
  end

  def get_data_from_services(services)
    @data_hash = {}
    @total_users_with_valid_accounts = User.where(mws_key_valid: true).count
    if services.include?(FetchFeeEstimateService)
      asins_list = @list
    else
      asins_list = fetch_asins_for_services
    end
    services.each do |klass|
      @file_upload.set_progress_according_to_step(klass.to_s)
      @data_arr = []
      already_in_use_users = []
      Parallel.map(asins_list.each_slice(@total_users_with_valid_accounts), in_threads: 30) { |list|
        user = User.set_user_for_client(already_in_use_users)
        puts "USER START", user.email, "USER END"
        already_in_use_users << user.id
        @data_arr << klass.new(user, list).get_data
      }
      @data_hash[klass.to_s] = @data_arr.flatten
    end
    return {data: @data_hash, asins_list: asins_list}
  end

  def fetch_asins_for_services
    @file_upload.set_progress_according_to_step("FetchMatchingProductDataService")
    data_arr = []
    already_in_use_users = []
    Parallel.map(@list.each_slice(@total_users_with_valid_accounts), in_threads: 30) { |list|
      user = User.set_user_for_client(already_in_use_users)
      puts "USER START", user.email, "USER END"
      already_in_use_users << user.id
      data_arr << FetchMatchingProductDataService.new(user, @list_type, list).get_data
    }
    @data_hash["FetchMatchingProductDataService"] = data_arr.flatten
    asins_list = []
    @data_hash["FetchMatchingProductDataService"].each do |datum|
      next if datum["Error"].present?
      products = [datum["Products"]["Product"]].flatten
      products.each do |product|
        asins_list << product["Identifiers"]["MarketplaceASIN"]["ASIN"] rescue nil
      end
    end
    asins_list.reject(&:blank?)
  end
end
