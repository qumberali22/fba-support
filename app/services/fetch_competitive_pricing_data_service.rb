class FetchCompetitivePricingDataService
  def initialize(user, list)
    @user = user
    @list = list
    @client = set_client user
  end

  def get_data
    response_arr = []
    retries = 0
    @list.each_slice(10).each do |list_item|
      retries = 0
      begin
        puts "**************************NOTICE ME******************************"
        puts "**************************NOTICE ME******************************"
        puts "**************************CAME IN FetchCompetitivePricingDataService******************************"
        puts "**************************NOTICE ME******************************"
        puts "**************************NOTICE ME******************************"
        puts "**************************NOTICE ME******************************"
        response = @client.get_competitive_pricing_for_asin(ENV['MARKETPLACE_ID'], list_item)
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
    @user = User.set_user_for_client
    @client = set_client @user
    p "Going with #{@user.email}"
  end

end
