class Users::SessionsController < Devise::SessionsController
  before_action :configure_sign_in_params, only: [:create]
  skip_before_filter :verify_authenticity_token, :only => [:create, :destroy]
  skip_before_action :check_mws_keys, :check_basic_plan, :check_company
  respond_to :json
  # GET /resource/sign_in
  def new
    render json: { message: "Sign in Required!" }, status: 401
  end

  # POST /resource/sign_in
  def create
    ((render json: { user: current_user, message: "You have successfully signed in" }, status: 200);return) if current_user
    render json: { message: "Incorrect email or password!" },status: 401
  end

  # DELETE /resource/sign_out
  def destroy
    signed_out = (Devise.sign_out_all_scopes ? sign_out : sign_out(resource_name))
    yield if block_given?
    render json: { message: "Signed out successfully!" }, status: 200
  end

  # protected

  # If you have extra params to permit, append them to the sanitizer.
  def configure_sign_in_params
    devise_parameter_sanitizer.permit(:sign_in, keys: [:attribute])
    flash[:alert] = "Email or Password is not correct."
  end

  private

  def respond_with(resource, _opt = {})
    super
  end

  # def resolve_layout
  #   case action_name
  #   when 'new', 'create'
  #     'contact'
  #   else
  #     'users'
  #   end
  # end
end
