class Api::V2::PlaidController < ActionController::API
  # before_action :authenticate_user!

  def generate_access_token
    begin
      client = Plaid::Client.new(
        env: :sandbox,
        client_id: ENV['PLAID_CLIENT_ID'],
        secret: ENV['PLAID_SECRET'],
        public_key: ENV['PLAID_PUBLIC_KEY']
      )
      exchange_token_response = client.item.public_token.exchange(params[:public_token])
      access_token = exchange_token_response['access_token']
      response = {
        success: true,
        access_token: access_token
      }
      status = 200
    rescue => e
      response = {
        success: false,
        error: e
      }
      status = 401
    end
    render json: response
  end

  def generate_bank_account
    begin
      stripe_response = Stripe::Customer.create_source(
        current_user.stripe_id,
        { source: params[:bank_account_token] }
      )
      response = {
        success: true,
        response: stripe_response
      }
    rescue => e
      response = {
        success: false,
        response: e
      }
    end
    render json: response
  end

  def current_user
    User.find(8)
  end
end
