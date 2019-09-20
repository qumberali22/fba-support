class FetchMatchingProductDataService
  def initialize(user, list_type, list)
    @user = user
    @list_type = list_type
    @list = list
    @client = @user.set_client
  end

  def get_data
    response_arr = []
    retries = 0
    @list.each_slice(5).each do |list_item|
      begin
        puts "**************************NOTICE ME******************************"
        puts "**************************NOTICE ME******************************"
        puts "******* CAME IN FetchMatchingProductDataService  ****************"
        puts "**************************NOTICE ME******************************"
        puts "**************************NOTICE ME******************************"
        puts "**************************NOTICE ME******************************"
        response = @client.get_matching_product_for_id(ENV['MARKETPLACE_ID'], @list_type, list_item)
        percentage_remaining = (response.headers["x-mws-quota-remaining"].to_i.to_f / response.headers["x-mws-quota-max"].to_i.to_f * 100).to_i
        puts "-=-=-=-=-=-=-=- #{percentage_remaining} -=-=-=-=-=-=-=-=-=-=-=-=-"
        update_user_and_client if percentage_remaining <= 25
        response_arr << response.parse
      rescue => e
        puts "-=-=-=-=-=-=-=-=-=-=-=-=-=-", e, "-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-"
        puts @user.email
        retries += 1
        @user.update(mws_key_valid: false) if e.message.include?("denied")
        update_user_and_client
        retry if retries <=3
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
