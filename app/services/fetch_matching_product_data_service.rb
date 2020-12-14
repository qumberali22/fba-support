class FetchMatchingProductDataService
  def initialize(user, list_type, list, payload_in_array = false)
    @user = user
    @list_type = list_type
    @list = list
    @client = @user.set_client
    @payload_in_array = payload_in_array
  end

  def get_data
    response_arr = []
    @list.each_slice(5).each do |list_item|
      retries = 0
      begin
        records = @payload_in_array ? list_item : list_item.map(&:first).flatten
        response = @client.get_matching_product_for_id(ENV['MARKETPLACE_ID'], @list_type, records)
        percentage_remaining = (response.headers["x-mws-quota-remaining"].to_i.to_f / response.headers["x-mws-quota-max"].to_i.to_f * 100).to_i
        update_user_and_client if percentage_remaining <= 25
        response_arr << response.parse
      rescue => e
        retries += 1
        puts e.message
        if e.message.include?("throttled")
          puts e.message
          update_user_and_client
          retry
        else
          @user.update(mws_key_valid: false) if e.message.include?("denied") || e.message.include?("Missing required parameter")
          update_user_and_client
          retry if retries <=3
        end

      end
    end
    final_records = @payload_in_array ? response_arr.flatten : response_arr.flatten.map!{ |p| p[:entry_id] = @list[p['Id']] ; p }
    return final_records
  end

  private

  def update_user_and_client
    res = User.set_client_and_user
    @client = res[:client]
    @user = res[:user]
  end

end
