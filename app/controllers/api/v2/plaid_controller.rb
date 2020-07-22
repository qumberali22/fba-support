class Api::V2::PlaidController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def generate_access_token
    begin
      client = Plaid::Client.new(
        env: Rails.env.production? ? :production : :sandbox,
        client_id: ENV['PLAID_CLIENT_ID'],
        secret: ENV['PLAID_SECRET'],
        public_key: ENV['PLAID_PUBLIC_KEY']
      )
      exchange_token_response = client.item.public_token.exchange(params[:public_token])
      access_token = exchange_token_response['access_token']

      stripe_response = client.processor.stripe.bank_account_token.create(access_token, params[:account_id])
      bank_account_token = stripe_response['stripe_bank_account_token']

      stripe_response = Stripe::Customer.create_source(
        current_user.stripe_id,
        { source: bank_account_token }
      )
      response = {
        success: true,
        response: stripe_response
      }
      status = 200
    rescue => e
      response = {
        success: false,
        response: e
      }
      status = 422
    end
    render json: response, status: status
  end
end
