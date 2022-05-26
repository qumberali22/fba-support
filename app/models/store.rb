# frozen_string_literal: true

# == Schema Information
#
# Table name: stores
#
#  id            :integer          not null, primary key
#  name          :string(255)
#  user_id       :integer
#  refresh_token :text(65535)
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#  aws_region    :string(255)
#
# Indexes
#
#  index_stores_on_user_id  (user_id)
#

# Class to handle Walmart and Amazon Stores and update AO and Repricer as well
class Store < ApplicationRecord
  belongs_to :user
  has_many :amz_marketplaces

  before_update :manage_walmart_credentials, if: -> { %i[seller_id_changed? auth_token_changed?] && :walmart? }
  before_update :update_auto_ordering_auth_token, if: :walmart?
  before_update :manage_walmart_credentials_for_auto_ordering, if: -> { %i[seller_id_changed? auth_token_changed?] && :walmart? }
  before_update :manage_mws_credentials, if: -> { %i[seller_id_changed? auth_token_changed?] && :amazon? }

  validates :region, uniqueness: { scope: [:user_id, :platform_type], message: 'Store is already created for this region and type.' }

  def validation_for_walmart_credentials(credentials)
    require 'uri'
    require 'net/http'
    url = URI("https://marketplace.walmartapis.com/v3/token")
    http = Net::HTTP.new(url.host, url.port)
    http.use_ssl = true
    http.verify_mode = OpenSSL::SSL::VERIFY_NONE
    credentials = Base64.strict_encode64(credentials.join(':'))
    request = Net::HTTP::Post.new(url)
    request['content-type'] = 'application/x-www-form-urlencoded'
    request['wm_svc.name'] = 'Walmart Marketplace'
    request['wm_qos.correlation_id'] = 'UanhrQRfu87DW1VQbwCXDmfXdHw8auq474HQ'
    request['accept'] = 'application/json'
    request['authorization'] = "Basic #{credentials}"
    request['cache-control'] = 'no-cache'
    request['postman-token'] = '7e245d45-9cdd-d2ba-1cda-9c3f1b6f1fa3'
    request.body = 'grant_type=client_credentials'
    response = http.request(request)
    response.code == '200' ? true : false
  end

  def manage_walmart_credentials
    if validation_for_walmart_credentials([seller_id, auth_token])
      return true
    else
      self.update_columns(seller_id: nil, auth_token: nil)
      return false
    end
  end

  def update_auto_ordering_auth_token
    if user.auto_ordering_auth_token.blank? && seller_id.present? && auth_token.present? && Rails.env.production?
      payload = {
        name: user.full_name,
        email: user.email,
        consumerKey: seller_id,
        secretKey: auth_token
      }
      response = HTTParty.post("#{ENV['AO_API_URL']}/unauthorized/add_supplier", body: payload.to_json, headers: { 'Content-Type' => 'application/json', })
      if response.parsed_response["success"]
        user.update_columns(auto_ordering_auth_token: response.parsed_response["createRes"]["authToken"])
        return true
      else
        errors.add(:base, response.parsed_response["message"])
        return false
      end
    end
  end

  def manage_walmart_credentials_for_auto_ordering
    if user.auto_ordering_auth_token.present? && seller_id.present? && auth_token.present? && Rails.env.production?
      payload = {
        consumerKey: seller_id,
        secretKey: auth_token
      }
      headers = {
        'Content-Type' => 'application/json',
        'Authorization' => "Bearer #{user.auto_ordering_auth_token}"
      }
      HTTParty.put("#{ENV['AO_API_URL']}/supplier/update-supplier", body: payload.to_json, headers: headers)
    end
  end

  def manage_mws_credentials
    if (seller_id_changed? || auth_token_changed?)
      message, status = CheckValidCredentialsWorker.new.keys_valid?(seller_id, auth_token)
      if !status
        self.seller_id = "#{seller_id}-error"
        self.auth_token = "#{auth_token}-error"
        errors.add(:base, "Invalid Credentials: #{message}")
        user.update_columns(mws_key_valid: false)
      else
        user.update_columns(mws_key_valid: true, seller_id: seller_id, auth_token: auth_token)
        begin
          payload = {
            "id": user.id,
            "sellerId": seller_id,
            "mwsAuthToken": auth_token
          }
          HTTParty.put("#{ENV["REPRICER_BASE_URL"]}local/users/#{user.id}/update-user-subscriptions", body: payload.to_json, headers: { 'Content-Type' => 'application/json', })
          SwitchUserToSpService.new(self).refresh_token if refresh_token.blank?
        rescue => e
          puts e
        end
        true
      end
    else
      true
    end
  end

  private

  def walmart?
    return true if platform_type == 'Walmart'
  end

  def amazon?
    return true if platform_type == 'Amazon'
  end
end
