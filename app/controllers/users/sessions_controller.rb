class Users::SessionsController < Devise::SessionsController
  # before_action :configure_sign_in_params, only: [:create]
  skip_before_filter :verify_authenticity_token, :only => [:create, :destroy]
  skip_before_action :check_mws_keys, :check_basic_plan, :check_company
  respond_to :json
  # GET /resource/sign_in
  # def new
  #   super
  #   # render json: { message: "Sign in Required!" }, status: 401
  # end

  # POST /resource/sign_in
  # def create
  #   super
  # end

  # DELETE /resource/sign_out
  # def destroy
  #   super
  #   render json: { message: 'Signed out!', success: true }
  # end

  # protected

  # If you have extra params to permit, append them to the sanitizer.
  # def configure_sign_in_params
  #   devise_parameter_sanitizer.permit(:sign_in, keys: [:attribute])
  #   flash[:alert] = "Email or Password is not correct."
  # end

  # def respond_with(resource, _opt = {})
  #   super
  # end

end
