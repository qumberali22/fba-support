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
end
