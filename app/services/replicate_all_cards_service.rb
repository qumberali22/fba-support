# frozen_string_literal: true

# A service to replicate default cards to a qb account
class ReplicateAllCardsService
  include ChargesHelper

  def initialize(user_id)
    user = User.find(user_id)
    @affiliates = User.where(id: [user.id, user.affiliates.ids].flatten)
  end

  def replicate_all
    errored_users = []
    @affiliates.each do |affiliate|
      next if affiliate.users_data.nil?

      begin
        affiliate.users_data.split(',').each do |card_data|
          card = JSON.parse(Base64.decode64(card_data))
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
          affiliate.update(with_new_qb_account: true) if result[:code] == 200
          qb_creds.update_columns(source_id: result[:result]["id"], source_type: 'card') if result[:result].present? && result[:code] == 200
        end
      rescue => e
        puts e
        errored_users << { user: affiliate.id, error: result} if (result.to_json.include? 'errors') || (result.to_json.include? 'Duplicate Name Exists Error')
        puts errored_users
      end
    end
  end
end
