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

class Store < ApplicationRecord
  belongs_to :user
  has_many :amz_marketplaces

  before_update :manage_mws_credentials, if: %i[seller_id_changed? auth_token_changed?]
  validates :region, uniqueness: { scope: [:user_id, :platform_type], message: "Store is already created for this region and type." }

  def manage_mws_credentials
    if seller_id_changed? || auth_token_changed?
      message, status = CheckValidCredentialsWorker.new.keys_valid?(seller_id, auth_token)
      if !(status)
        self.seller_id = "#{seller_id}-error"
        self.auth_token = "#{auth_token}-error"
        errors.add(:base, "Invalid Credentials: #{message}")
      else
        begin
          payload = {
            "id": id,
            "sellerId": seller_id,
            "mwsAuthToken": auth_token

          }
          HTTParty.put("#{ENV["REPRICER_BASE_URL"]}local/users/#{id}/update-user-subscriptions", body: payload.to_json, headers: { 'Content-Type' => 'application/json', })
          SwitchUserToSpService.new(self).refresh_token if refresh_token.blank?
        rescue => e
          puts e
        end
        true
      end
    else
      return true
    end
  end
end
