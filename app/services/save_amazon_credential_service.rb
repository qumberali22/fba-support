# frozen_string_literal: true

# Class to save user credentials to S3 for catalogue analyser
class SaveAmazonCredentialService
  include Sidekiq::Worker
  include Sidekiq::Status::Worker
  sidekiq_options :retry => false, :backtrace => true, :queue => :default

  def perform
    clients_data = []
    @users = User.where(mws_key_valid: true)
    @users.each do |user|
      clients_data << {
        user_id: user.id,
        merchant_id: user.try(:seller_id).try(:presence).to_s.upcase,
        mws_market_place_id: user.try(:mws_market_place_id).try(:presence),
        auth_token: user.try(:mws_access_token).try(:presence)
      }
    end
    Aws::S3::Resource.new.bucket(ENV['AMAZON_CREDENTIALS_BUCKET_NAME']).put_object({ key: 'amazon_user_credentials.json', body: clients_data.to_json })
  end
end