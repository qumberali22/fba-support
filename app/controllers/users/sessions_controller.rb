# frozen_string_literal: true

# Devise Controller class for session handling
class Users::SessionsController < Devise::SessionsController
  # before_action :configure_sign_in_params, only: [:create]
  before_action :token_revoked?, only: :destroy
  skip_before_filter :verify_authenticity_token, only: %i[create destroy]
  skip_before_action :check_mws_keys, :check_basic_plan, :check_company
  skip_before_action :verify_signed_out_user, only: :destroy

  respond_to :json
  # GET /resource/sign_in
  # def new
  #   super
  #   # render json: { message: 'Sign in Required!' }, status: 401
  # end

  # POST /resource/sign_in
  # def create
  #   super
  # end

  # DELETE /resource/sign_out
  # def destroy
  #   super
  # end

  # protected

  # If you have extra params to permit, append them to the sanitizer.
  # def configure_sign_in_params
  #   devise_parameter_sanitizer.permit(:sign_in, keys: [:attribute])
  #   flash[:alert] = 'Email or Password is not correct.'
  # end

  # def respond_with(resource, _opt = {})
  #   super
  # end

  def respond_to_on_destroy
    if @status
      render json: {
        message: 'Invalid Token'
      }, status: :unauthorized
    else
      render json: {
        status: 200, message: 'Logged out successfully'
      }, status: :ok
    end
  end

  def token_revoked?
    token = request.headers['Authorization']
    data = JWT::JSON.parse(Base64.urlsafe_decode64(token.split('.')[1]))
    return @status = User.find_by(jti: data['jti']).nil? if data['jti'].present?

    @status = true
  end
end
