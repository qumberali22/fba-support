class FetchLowestPriceListingService
  def initialize(user, list_type, list)
    @user = user
    @list_type = list_type
    @list = list
    @client = set_client user
  end

  def get_data
    response_arr = []
    retries = 0
    errored_asins = []
    @list.each_slice(5).each do |list_item|
      begin
        retries = 0
        response = @client.get_lowest_offer_listings_for_asin(ENV['MARKETPLACE_ID'], list_item)
        quota_remaining = response.headers["x-mws-quota-remaining"].to_i
        total_quota = response.headers["x-mws-quota-max"].to_i
        percentage_remaining = (quota_remaining.to_f / total_quota.to_f * 100).to_i
        puts "-=-=-=-=-=-=-=- #{percentage_remaining} -=-=-=-=-=-=-=-=-=-=-=-=-"
        update_user_and_client if percentage_remaining <= 25
        response_arr << response.parse
      rescue => e
        puts "-=-=-=-=-=-=-=-=-=-=-=-=-=-", e, "-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-", list_item
        retries += 1
        @user.update(lowest_offer_listing_access: false) if e.message.include?("denied")
        update_user_and_client
        if e.message.include?("invalid ASIN")
          errored_asins << list_item
          next
        end
        retry if retries <=3
      end
    end
    return {data: response_arr.flatten, errored_asins: errored_asins.flatten}
  end

  private

  def set_client user
    merchant_id = user.try(:seller_id).try(:presence)
    mws_access_token = user.try(:mws_access_token).try(:presence)
    @client = MWS.products(
      merchant_id: merchant_id,
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'],
      marketplace: ENV['MARKETPLACE_ID'],
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: mws_access_token)
  end

  def update_user_and_client
    puts "I came here to update client and user"
    @user = FetchDataFromAmazonService.set_user_for_client("lowest_offer_listing_access")
    @client = set_client @user
    p "Going with #{@user.email}"
  end

end
