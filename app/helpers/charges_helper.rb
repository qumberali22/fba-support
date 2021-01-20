require 'intuit-oauth'
require 'rest-client'

module ChargesHelper
  def send_request(url, request_type, params={}, headers={})
  result = '{}'
    begin
      headers = {
        "Authorization" =>"Bearer #{refresh_access_token}",
        "request-id" => Digest::MD5.hexdigest(Time.now.to_f.to_s + $PID.to_s),
        "content-type" => "application/json",
        "accept": "application/json"
      }
      headers.merge!(headers)
      if request_type == 'get'
        result = RestClient.get(url, headers).body
      elsif request_type == 'post'
        result = RestClient.post(url, params.to_json, headers).body
      elsif request_type == 'delete'
        result = RestClient.delete(url, headers).body
      end
      {result: (result.present?) ? JSON.parse(result) : {} , message: "Completed Successfully", code: 200}
    rescue Exception => ex
      puts ex.message
      {result: JSON.parse(result), message: ex.message, code: 422}
    end
  end

  def refresh_access_token
    quickbook_creds = Quickbook.last
    if (quickbook_creds.expires_at < DateTime.now)
      oauth_client = IntuitOAuth::Client.new(ENV['OAUTH_CLIENT_ID'], ENV['OAUTH_CLIENT_SECRET'], ENV['QUICKBOOK_REDIRECT_URI'], Rails.env)
      result = oauth_client.token.refresh_tokens(quickbook_creds.refresh_token)
      quickbook_creds.update(access_token: result.access_token, expires_at: (DateTime.now + 55.minutes))
    end
    quickbook_creds.access_token
  end

  def get_qb_online_url(api_url)
    (Rails.env.development?) ? "https://sandbox-quickbooks.api.intuit.com" + api_url : "https://quickbooks.api.intuit.com" + api_url
  end

  def get_qb_payments_url(api_url)
    (Rails.env.development?) ? "https://sandbox.api.intuit.com" + api_url : "https://api.intuit.com" + api_url
  end

  def add_customer(user)
    begin
      params = {
        "DisplayName" => user.email
      }
      url = get_qb_online_url("/v3/company/4620816365158279130/customer?minorversion=55")
      customer = send_request(url, 'post', params)
      user.update_columns(qb_customer_id: customer[:result]["Customer"]["Id"])
    rescue Exception => ex
      puts ex.message
    end
  end

end
