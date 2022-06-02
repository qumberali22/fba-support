class SwitchUserToSpService < SpApiService

  def initialize(store)
    @store = store
    @base_url = url_and_region_maping['us-east-1'.to_sym]
  end

  def grantless_access_token
    begin
      payload = grantless_access_token_payload
      headers =  { 'Content-Type' => 'application/json' }
      response = HTTParty.post("#{ENV['AUTHENTICATION_URL']}", body: payload.to_json, headers: headers)
      response['access_token']
    rescue => e
      puts e.message
    end
  end

  def authorization_code
    access_token = grantless_access_token
    credentials = get_assume_role
    seller_id = @store.instance_of?(Store) ? @store.user.seller_id.to_s.upcase : @store.seller_id.to_s.upcase
    mws_auth_token = @store.instance_of?(Store) ? @store.user.mws_access_token : @store.mws_access_token
    request_parameters = get_query_parameters({
                                                "sellingPartnerId": seller_id,
                                                "developerId": ENV['DEVELOPER_ID'],
                                                "mwsAuthToken": mws_auth_token
                                              })
    url = "#{@base_url}/authorization/v1/authorizationCode"
    response = signed_request(url, request_parameters, 'GET', credentials, access_token)
    response['payload'].try(:[], 'authorizationCode').nil? ? response : response['payload'].try(:[], 'authorizationCode')
  rescue => e
    puts e.message
  end

  def refresh_token(auth_code = nil)
    auth_code = authorization_code if auth_code.nil?
    payload = refresh_token_payload(auth_code)
    headers =  { 'Content-Type' => 'application/json' }
    response = HTTParty.post(ENV['AUTHENTICATION_URL'].to_s, body: payload.to_json, headers: headers)
    response = JSON.parse(response.body)
    return false if response['refresh_token'].nil?

    if @store.instance_of?(Store)
      if @store.id.nil?
        @store.refresh_token = response['refresh_token']
        @store.save
      else
        @store.update_columns(refresh_token: response['refresh_token'])
      end
      @store.user.update_columns(refresh_token: response['refresh_token'])
      @store.amz_marketplaces.where(marketplace_id: 'ATVPDKIKX0DER').first_or_create
      @store.user.update_crendetial_over_ao if @store.user.drop_ship_mappings.count.positive?
      @store.user.update_refresh_token_over_lister
    elsif @store.instance_of?(User)
      @store.update_columns(refresh_token: response['refresh_token'])
      if @store.stores.where(platform_type: 'Amazon').count.zero?
        Store.create(
          name: 'North America',
          platform_type: 'Amazon',
          user_id: @store.id,
          region: 'na',
          seller_id: @store.seller_id,
          auth_token: @store.mws_access_token
        )
      end
      @store.stores.where(platform_type: 'Amazon').last.amz_marketplaces.where(marketplace_id: 'ATVPDKIKX0DER').first_or_create
      @store.stores.where(platform_type: 'Amazon').last.update_columns(refresh_token: response['refresh_token'])
      @store.update_crendetial_over_ao if @store.drop_ship_mappings.count.positive?
      @store.update_refresh_token_over_lister
    end
    true
    # rescue => e
    #   puts e.message
  end
end
