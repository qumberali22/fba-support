# frozen_string_literal: true

require 'intuit-oauth'
require 'rest-client'
# Helper methods for Quicbook api calls
module ChargesHelper
  def send_request(url, request_type, params={}, headers={}, creds_for, user)
    result = {}
    begin
      headers = {
        'Authorization': "Bearer #{refresh_access_token(creds_for, user)}",
        'request-id': Digest::MD5.hexdigest(Time.now.to_f.to_s + $PID.to_s),
        'content-type': 'application/json',
        'accept': 'application/json'
      }
      headers.merge!(headers)
      case request_type
      when 'get'
        result = HTTParty.get(url, headers: headers)
      when 'post'
        result = HTTParty.post(url, body: params.to_json, headers: headers)
      when 'delete'
        result = HTTParty.delete(url, headers: headers)
      end
      raise 'Request Failed' if (result.to_json.include? 'errors') || (result.to_json.include? 'Duplicate Name Exists Error')

      { result: result.present? ? result : {}, message: 'Completed Successfully', code: 200 }
    rescue StandardError => e
      error_response = result.dig('errors') || result.dig('Fault', 'Error')
      error_response = error_response.present? ? error_response[0]['message'] || error_response[0]['Message'] : ''
      message = "#{e.message} #{error_response}"
      message = "User: #{user&.email} #{message}\n#{creds_for}\n#{url}"
      UserMailer.qb_exception_notifier(message).deliver_now
      puts message
      { result: result, message: message, code: 422 }
    end
  end

  def refresh_access_token(creds_for, user = nil)
    creds = quickbooks_creds(creds_for, user)
    fetch_update_refresh_token(creds) if creds&.expires_at.nil? || creds.expires_at < DateTime.now
    creds.access_token
  end

  def fetch_update_refresh_token(creds)
    oauth_client = IntuitOAuth::Client.new(creds.client_id, creds.client_secret, creds.redirect_url, Rails.env)
    result = oauth_client.token.refresh_tokens(creds.refresh_token)
    creds.update(
      access_token: result.access_token,
      expires_at: (DateTime.now + 50.minutes),
      refresh_token: result.refresh_token,
      x_refresh_token_expires_at: (DateTime.now + (result.x_refresh_token_expires_in / 60 / 60).to_i.hours)
    )
  end

  def get_qb_online_url(api_url)
    Rails.env.production? ? "https://quickbooks.api.intuit.com#{api_url}" : "https://sandbox-quickbooks.api.intuit.com#{api_url}"
  end

  def get_qb_payments_url(api_url)
    Rails.env.production? ? "https://api.intuit.com#{api_url}" : "https://sandbox.api.intuit.com#{api_url}"
  end

  def add_customer(user, creds_for)
    return user.qb_accounts.find_by(name: creds_for) if check_customer(user, creds_for).positive?

    company_id = quickbooks_creds(creds_for, user).realm_id
    params = { 'DisplayName' => user.email }
    url = get_qb_online_url("/v3/company/#{company_id}/customer?minorversion=55")
    customer = send_request(url, 'post', params, {}, creds_for, user)
    user.qb_accounts.find_or_create_by(name: creds_for).update_columns(customer_id: customer[:result]['Customer']['Id'])
  rescue StandardError => e
    puts e.message
  end

  def check_customer(user, creds_for)
    company_id = quickbooks_creds(creds_for).realm_id
    url = get_qb_online_url("/v3/company/#{company_id}/query?query=select Id from Customer Where DisplayName='#{user.email}'&minorversion=63")
    customer_id = send_request(url, 'get', {}, {}, creds_for, user)
    return 0 unless customer_id[:code] == 200 && customer_id[:result].dig('QueryResponse', 'maxResults').to_i.positive?

    qb_customer_id = customer_id[:result].dig('QueryResponse', 'Customer')[0]['Id']
    user.qb_accounts.where(name: creds_for).update_all(customer_id: qb_customer_id)
  rescue StandardError => e
    puts e.message
  end

  def calculacte_bill(qb_subscription)
    plan = qb_subscription.qb_plan
    return 0.0 if plan.amount.zero?

    per_day_charges = (plan.amount / 30).to_f
    total_days = (qb_subscription.created_at.to_date - Date.today).to_i.zero? ? 1 : (qb_subscription.created_at.to_date - Date.today).to_i
    plan.amount - (total_days * per_day_charges)
  end

  def quickbooks_creds(creds_for, user = nil)
    current_user = user if user.present?
    user = current_user.presence unless user.nil? || current_user.present?
    return Quickbook.where(creds_for: creds_for).last unless creds_for.include?('affiliate')

    affiliate_manager_id = user.is_affiliate_manager ? user : user.affiliate_manager if user.present?
    affiliate_manager_id = user if affiliate_manager_id.nil?
    Quickbook.where(creds_for: creds_for, user_id: affiliate_manager_id).last
  end
end
