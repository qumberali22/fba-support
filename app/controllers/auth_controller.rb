class AuthController < ApplicationController
  # Prevent CSRF attacks by raising an exception.
  # For APIs, you may want to use :null_session instead.
  # protect_from_forgery with: :exception

  def login
    amazon_callback_uri = params['amazon_callback_uri']
    amazon_state = params['amazon_state']
    params['selling_partner_id']
    sales_support_redirect_url = 'https://sales.support/auth/selling_partner'
    url = "#{amazon_callback_uri}?redirect_url=#{sales_support_redirect_url}&amazon_state=#{amazon_state}&state=ABC"
    redirect_to url
  end

  def selling_partner
    refresh_token(params['spapi_oauth_code'], params['mws_auth_token'], params['selling_partner_id'])
    render json: { success: true, message: 'Successfully Authorized.' }
  end

  private

  def refresh_token(oauth_code, mws_auth_token, seller_id)
    auth_code = oauth_code
    @user = User.find_by(seller_id: seller_id)
    payload = refresh_token_payload(auth_code)
    headers =  { 'Content-Type' => 'application/json' }
    response = HTTParty.post("#{ENV['AUTHENTICATION_URL']}", body: payload.to_json, headers: headers)
    response = JSON.parse(response.body)
    @user.update(refresh_token: response['refresh_token'], mws_access_token: mws_auth_token)
    if @user.stores.where(platform_type: 'Amazon').present?
      @user.stores.where(platform_type: 'Amazon').last.update(refresh_token: response['refresh_token'])
    else
      Store.create(name: 'North America', user_id: @user.id, refresh_token: response['refresh_token'], aws_region: 'us-east-1')
    end
    @user.update_crendetial_over_ao if @user.drop_ship_mappings.count.positive?
    @user.update_refresh_token_over_lister
  rescue StandardError => e
    puts e.message
  end

  def refresh_token_payload(code)
    { client_id: ENV['CLIENT_ID'],
      client_secret: ENV['CLIENT_SECRET'],
      grant_type: 'authorization_code',
      code: code }
  end
end
