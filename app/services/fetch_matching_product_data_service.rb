class FetchMatchingProductDataService
  def initialize(user, list_type, list)
    @user = user
    @list_type = list_type
    @list = list
    @client = @user.set_client
  end

  def get_data
    response_arr = []

    puts "******* CAME IN FetchMatchingProductDataService  ****************"
    @list.each_slice(5).each do |list_item|
      retries = 0
      begin
        response = @client.get_matching_product_for_id(ENV['MARKETPLACE_ID'], @list_type, list_item)
        percentage_remaining = (response.headers["x-mws-quota-remaining"].to_i.to_f / response.headers["x-mws-quota-max"].to_i.to_f * 100).to_i
        puts "-=-=-=-=-=-=-=- #{percentage_remaining} -=-=-=-=-=-=-=-=-=-=-=-=-"
        update_user_and_client if percentage_remaining <= 25
        response_arr << response.parse
      rescue => e
        retries += 1
        if e.message.include?("throttled")
          puts e.message
          sleep(3)
          retry
        else
          @user.update(mws_key_valid: false) if e.message.include?("denied") || e.message.include?("Missing required parameter")
          update_user_and_client
          retry if retries <=3
        end

      end
    end
    return response_arr.flatten
  end

  private

  def update_user_and_client
    res = User.set_client_and_user
    @client = res[:client]
    @user = res[:user]
  end

end
