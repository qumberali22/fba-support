class Users::SessionsController < Devise::SessionsController
  before_action :configure_sign_in_params, only: [:create]
  skip_before_filter :verify_authenticity_token, :only => :create
  skip_before_action :check_mws_keys, :check_basic_plan, :check_company
  respond_to :json
  # GET /resource/sign_in
  def new
    # byebug
    @current_user = current_user
    sign_in(resource)
    super
  end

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

  def respond_with(resource, _opt = {})
    super
    sign_in(resource)
    # if current_user.first_name.empty? || current_user.last_name.empty?
    #   flash[:alert] = "Please input name!"
    # else
    #   flash[:alert] = "Signed in successfully!"
    # end
    # render json: { user: current_user }
  end

  def log_out_success
    render json: { message: "You are logged out." }, status: :ok
  end

  def resolve_layout
    case action_name
    when 'new', 'create'
      'contact'
    else
      'users'
    end
  end
end
