class Users::SessionsController < Devise::SessionsController
  layout :resolve_layout
  before_action :configure_sign_in_params, only: [:create]
  skip_before_filter :verify_authenticity_token, :only => :create
  skip_before_action :check_mws_keys, :check_basic_plan, :check_company
  # GET /resource/sign_in
  # def new
  #   super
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
  def configure_sign_in_params
    devise_parameter_sanitizer.permit(:sign_in, keys: [:attribute])
    flash[:alert] = "Email or Password is not correct."
  end

  private

  def resolve_layout
    case action_name
    when 'new', 'create'
      'contact'
    else
      'users'
    end
  end
end
