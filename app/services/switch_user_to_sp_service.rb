class SwitchUserToSpService < SpApiService

  def initialize(store)
    @store = store
    @base_url = url_and_region_maping[@store.aws_region.to_sym]
  end

  def grantless_access_token
    begin
      payload = grantless_access_token_payload
      headers =  { 'Content-Type' => 'application/json' }
      response = HTTParty.post("#{ENV["AUTHENTICATION_URL"]}", body: payload.to_json, headers: headers)
      response["access_token"]
    rescue => e
      puts e.message
    end
  end

  def authorization_code
    begin
      access_token = grantless_access_token
      credentials = get_assume_role(@store.aws_region)
      request_parameters = get_query_parameters({
        "sellingPartnerId": @store.user.seller_id.to_s.upcase,
        "developerId": ENV["DEVELOPER_ID"],
        "mwsAuthToken": @store.user.mws_access_token
      })
      url  = "#{@base_url}/authorization/v1/authorizationCode"
      response = signed_request(url, request_parameters, "GET", credentials, access_token)
      response["payload"].try(:[], "authorizationCode").nil? ? response : response["payload"].try(:[], "authorizationCode")
    rescue => e
      puts e.message
    end
  end

  def refresh_token
    begin
      auth_code = authorization_code
      payload = refresh_token_payload(auth_code)
      headers =  { 'Content-Type' => 'application/json' }
      response = HTTParty.post("#{ENV["AUTHENTICATION_URL"]}", body: payload.to_json, headers: headers)
      response = JSON.parse(response.body)
      @store.user.update(refresh_token: response["refresh_token"])
      @store.update(refresh_token: response["refresh_token"])
      @store.user.update_crendetial_over_ao if @store.user.drop_ship_mappings.count.positive?
      @store.user.update_refresh_token_over_lister
      puts "Refresh Token----------------------"
      puts "Refresh Token has been generated--------"
    rescue => e
      puts e.message
    end
  end

end
