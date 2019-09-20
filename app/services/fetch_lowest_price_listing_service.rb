class FetchLowestPriceListingService
  def initialize(user, list)
    @user = user
    @list = list
    @client = @user.set_client
  end

  def get_data
    response_arr = []
    retries = 0
    errored_asins = []
    @list.each_slice(10).each do |list_item|
      begin
        retries = 0
        puts "**************************NOTICE ME******************************"
        puts "**************************NOTICE ME******************************"
        puts "**************************CAME IN FetchLowestPriceListingService******************************"
        puts "**************************NOTICE ME******************************"
        puts "**************************NOTICE ME******************************"
        puts "**************************NOTICE ME******************************"
        response = @client.get_lowest_offer_listings_for_asin(ENV['MARKETPLACE_ID'], list_item)
        percentage_remaining = (response.headers["x-mws-quota-remaining"].to_i.to_f / response.headers["x-mws-quota-max"].to_i.to_f * 100).to_i
        puts "-=-=-=-=-=-=-=- #{percentage_remaining} -=-=-=-=-=-=-=-=-=-=-=-=-"
        update_user_and_client if percentage_remaining <= 25
        response_arr << response.parse
      rescue => e
        puts "-=-=-=-=-=-=-=-=-=-=-=-=-=-", e, "-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-", list_item
        puts @user.email
        retries += 1
        @user.update(mws_key_valid: false) if e.message.include?("denied")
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

  def update_user_and_client
    res = User.set_client_and_user
    @client = res[:client]
    @user = res[:user]
  end

end
