# frozen_string_literal: true

# A service to replicate default cards to a qb account
class ReplicateAllCardsService
  include ChargesHelper
  include Sidekiq::Worker
  include Sidekiq::Status::Worker
  sidekiq_options :retry => false, :backtrace => true, :queue => :default

  def initialize(user)
    @affiliates = User.where(id: [user.id, user.affiliates.ids].flatten)
  end

  def perform
    errored_users = []
    @affiliates.each do |affiliate|
      next if affiliate.users_data.nil?

      card = JSON.parse(Base64.decode64(affiliate.users_data))
      qb_creds = affiliate.qb_accounts.find_or_create_by(name: 'affiliates')
      add_customer(affiliate, 'affiliates') if qb_creds&.customer_id.blank?
      qb_creds.reload
      payloads = {
        expMonth: card['b'],
        number: card['a'],
        expYear: card['c'],
        cvc: card['d']
      }
      url = get_qb_payments_url("/quickbooks/v4/customers/#{qb_creds&.customer_id}/cards")
      result = send_request(url, 'post', payloads, {}, 'affiliates', affiliate)
      errored_users << affiliate.id if (result.to_json.include? 'errors') || (result.to_json.include? 'Duplicate Name Exists Error')
    end
  end
end
