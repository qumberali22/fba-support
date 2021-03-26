require 'intuit-oauth'
require 'rest-client'

module ChargesHelper
  def send_request(url, request_type, params={}, headers={}, creds_for="dd_llc")
  result = {}
    begin
      headers = {
        "Authorization" =>"Bearer #{refresh_access_token(creds_for)}",
        "request-id" => Digest::MD5.hexdigest(Time.now.to_f.to_s + $PID.to_s),
        "content-type" => "application/json",
        "accept" => "application/json"
      }
      headers.merge!(headers)
      if request_type == 'get'
        result = HTTParty.get(url, headers: headers)
      elsif request_type == 'post'
        result = HTTParty.post(url, body: params.to_json, headers: headers)
      elsif request_type == 'delete'
        result = HTTParty.delete(url, headers: headers)
      end
      raise "Request Failed" if (result.to_json.include? "errors") || (result.to_json.include? "Duplicate Name Exists Error")
      {result: (result.present?) ? result : {} , message: "Completed Successfully", code: 200}
    rescue Exception => ex
      error_response = result["errors"] || result["Fault"]["Error"]
      error_response = error_response.present? ? error_response[0]["message"] || error_response[0]["Message"] : ""
      message = ex.message + " " + error_response.to_s
      UserMailer.qb_exception_notifier(message).deliver_now
      puts message
      {result: result, message: message, code: 422}
    end
  end

  def refresh_access_token(creds_for)
    creds = quickbooks_creds(creds_for)
    if (creds.expires_at < DateTime.now)
      if creds_for == "distro"
        oauth_client = IntuitOAuth::Client.new(ENV['DISTRO_OAUTH_CLIENT_ID'], ENV['DISTRO_OAUTH_CLIENT_SECRET'], ENV['DISTRO_QUICKBOOK_REDIRECT_URI'], Rails.env )
      elsif creds_for == "logistics"
        oauth_client = IntuitOAuth::Client.new(ENV['LOGISTICS_OAUTH_CLIENT_ID'], ENV['LOGISTICS_OAUTH_CLIENT_SECRET'], ENV['LOGISTICS_QUICKBOOK_REDIRECT_URI'], Rails.env )
      elsif creds_for == "ss_new_jersey_inc"
        oauth_client = IntuitOAuth::Client.new(ENV['NEW_JERSEY_LLC_OAUTH_CLIENT_ID'], ENV['NEW_JERSEY_LLC_OAUTH_CLIENT_SECRET'], ENV['NEW_JERSEY_LLC_QUICKBOOK_REDIRECT_URI'], Rails.env )
      elsif creds_for == "dd_llc"
        oauth_client = IntuitOAuth::Client.new(ENV['OAUTH_CLIENT_ID'], ENV['OAUTH_CLIENT_SECRET'], ENV['QUICKBOOK_REDIRECT_URI'], Rails.env )
      end
      result = oauth_client.token.refresh_tokens(creds.refresh_token)
      creds.update(access_token: result.access_token, expires_at: (DateTime.now + 50.minutes), refresh_token: result.refresh_token, x_refresh_token_expires_at: (DateTime.now + (result.x_refresh_token_expires_in/60/60).to_i.hours))
    end
    creds.access_token
  end

  def get_qb_online_url(api_url)
    (Rails.env.development? || Rails.env.staging?) ? "https://sandbox-quickbooks.api.intuit.com" + api_url : "https://quickbooks.api.intuit.com" + api_url
  end

  def get_qb_payments_url(api_url)
    (Rails.env.development? || Rails.env.staging?) ? "https://sandbox.api.intuit.com" + api_url : "https://api.intuit.com" + api_url
  end

  def add_customer(user, creds_for)
    company_id = quickbooks_creds(creds_for).realm_id
    begin
      params = {
        "DisplayName" => user.email
      }
      url = get_qb_online_url("/v3/company/#{company_id}/customer?minorversion=55")
      customer = send_request(url, 'post', params, {}, creds_for)
      if ["dd_llc", "ss_new_jersey_inc", "distro"].include? creds_for
        current_user.qb_accounts.find_or_create_by(name: ["dd_llc", "ss_new_jersey_inc", "distro"]).update_columns(customer_id: customer[:result]["Customer"]["Id"])
      else
        current_user.qb_accounts.find_or_create_by(name: [creds_for]).update_columns(customer_id: customer[:result]["Customer"]["Id"])
      end
    rescue Exception => ex
      puts ex.message
    end
  end

  def calculacte_bill(qb_subscription)
    plan = qb_subscription.qb_plan
    return 0.0 if plan.amount == 0.0
    per_day_charges = (plan.amount/30).to_f
    amount = plan.amount
    start_date = (qb_subscription.last_charged_at.nil?) ? qb_subscription.created_at : qb_subscription.last_charged_at
    total_days = ((qb_subscription.created_at.to_date - Date.today).to_i == 0) ? 1 : (qb_subscription.created_at.to_date - Date.today).to_i
    plan.amount - (total_days * per_day_charges)
  end

  def quickbooks_creds(creds_for)
    Quickbook.where(creds_for: creds_for).last
  end

end
