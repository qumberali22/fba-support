require 'net/http'
require 'peddler'

class CheckValidCredentialsWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform(user_id = nil)
    users = user_id.present? ? User.where(id: user_id) : User.all
    users.each do |user|
      begin
        client = user.set_client
        response = client.get_matching_product_for_id(ENV['MARKETPLACE_ID'], "ASIN", "B008PN57K2").parse
        user.update_columns(mws_key_valid: true) # It will throw exception if credentials are not valid
      rescue Exception => error
        user.update_columns(mws_key_valid: false)
      end
      sleep(0.3)
    end
  end

  def keys_valid?(seller_id, mws_access_token)
    begin
      client = MWS.products(
        merchant_id: seller_id.to_s.upcase,
        aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'],
        marketplace: ENV['MARKETPLACE_ID'],
        aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
        auth_token: mws_access_token)
      response = client.get_matching_product_for_id(ENV['MARKETPLACE_ID'], "ASIN", "B07JRBSPZ3").parse
      ["", true]
    rescue => e
      [e.message, false]
    end
  end
end
