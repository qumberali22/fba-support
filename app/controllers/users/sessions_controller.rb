class Users::SessionsController < Devise::SessionsController
  # before_action :configure_sign_in_params, only: [:create]
  skip_before_filter :verify_authenticity_token, :only => [:create, :destroy]
  skip_before_action :check_mws_keys, :check_basic_plan, :check_company
  respond_to :json
  # GET /resource/sign_in
  # def new
  #   render json: { message: "Sign in Required!" }, status: 401
  # end

  # POST /resource/sign_in
  def create
    unless request.format == :json
      sign_out
      render status: 406, 
               json: { message: "JSON requests only." } and return
    end
    # auth_options should have `scope: :api_user`
    resource = warden.authenticate!(auth_options)
    if resource.blank?
      render status: 401, 
               json: { response: "Access denied." } and return
    end
    sign_in(resource_name, resource)
    respond_with resource, location:
      after_sign_in_path_for(resource) do |format|
        format.json { render json: 
                        { success: true,
                              jwt: current_token,
                         response: "Authentication successful"
                         }
                     }
    end
  end

  # DELETE /resource/sign_out
  # def destroy
  #   signed_out = (Devise.sign_out_all_scopes ? sign_out : sign_out(resource_name))
  #   yield if block_given?
  #   after_sign_in_path_for(resource) do |format|
  #     format.json { render json: 
  #                     { success: true,
  #                      response: "Signed out successfully"
  #                      }
  #                  }
  #   end
  # end

  # protected

  # If you have extra params to permit, append them to the sanitizer.
  # def configure_sign_in_params
  #   devise_parameter_sanitizer.permit(:sign_in, keys: [:attribute])
  #   flash[:alert] = "Email or Password is not correct."
  # end

  private

  def current_token
    request.env['warden-jwt_auth.token']
  end

  # def respond_with(resource, _opt = {})
  #   super
  # end

  # def resolve_layout
  #   case action_name
  #   when 'new', 'create'
  #     'contact'
  #   else
  #     'users'
  #   end
  # end
end
