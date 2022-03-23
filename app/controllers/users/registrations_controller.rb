class Users::RegistrationsController < Devise::RegistrationsController
  skip_before_action :check_mws_keys, :check_basic_plan, :check_company
  respond_to :json

  # GET /resource/sign_up
  def new
    self.resource = resource_class.new(sign_up_params)
    store_location_for(resource, params[:redirect_to])
    super
  end

  # POST /resource
  def create
    params[:user][:jti] = SecureRandom.uuid
    build_resource(sign_up_params)
    resource.save
    yield resource if block_given?
    if resource.persisted?
      if resource.active_for_authentication?
        set_flash_message! :notice, :signed_up
        sign_up(resource_name, resource)
        company_name = params[:user][:company][:name]
        company = Company.where(name: company_name).first_or_create
        role_id = Role.find_by(name: Role::PUBLIC_USER).try(:id)
        role_id = Role.find_by(name: "Buyer").try(:id) if role_id.nil?
        resource.role_id = role_id
        resource.company_id = company.id
        resource.save
      else
        set_flash_message! :notice, :"signed_up_but_#{resource.inactive_message}"
        expire_data_after_sign_in!
      end
    else
      clean_up_passwords resource
      set_minimum_password_length
      respond_with resource
      return
    end
    if params[:user][:referral_code].present?
      user = User.find_by(referral_code: params[:user][:referral_code])
      current_user.update(referral_id: user.id) if user.present? && current_user.present?
    end
    response = { success: true, message: 'Signed Up Successfully!', jwt: current_token } if current_user
    (render json: response)
  end

  # GET /resource/edit
  # def edit
  #   super
  # end

  # PUT /resource
  def update
    # super

    self.resource = resource_class.to_adapter.get!(send(:"current_#{resource_name}").to_key)
    prev_unconfirmed_email = resource.unconfirmed_email if resource.respond_to?(:unconfirmed_email)

    resource_updated = update_resource(resource, account_update_params)
    yield resource if block_given?
    if resource_updated
      if is_flashing_format?
        flash_key = update_needs_confirmation?(resource, prev_unconfirmed_email) ?
          :update_needs_confirmation : :updated
        # set_flash_message :notice, flash_key
      end
      bypass_sign_in resource, scope: resource_name
      # respond_with resource, location: after_update_path_for(resource)
    else
      clean_up_passwords resource
      set_minimum_password_length
      # respond_with redirect_to: new_skynet_path,
                  #  notice: resource.errors['current_password'][0]
    end
    redirect_to edit_user_registration_path
  end

  # DELETE /resource
  def destroy
    super
  end

  # GET /resource/cancel
  # Forces the session data which is usually expired after sign
  # in to be expired now. This is useful if the user wants to
  # cancel oauth signing in/up in the middle of the process,
  # removing all OAuth session data.
  # def cancel
  #   super
  # end

  protected

  # def after_sign_up_path_for(resource)
  #   super
  #   # sign_in(resource)
  #   signed_in_root_path(resource)
  # end

  # def after_update_path_for(resource)
  #   # flash[:notice] = "Account succesfully updated"
  #   edit_user_registration_path
  # end

  # If you have extra params to permit, append them to the sanitizer.
  # def configure_sign_up_params
  #
  #   devise_parameter_sanitizer.permit(:sign_up, keys: [:eamil, :password, :password_confirmation])
  # end

  # If you have extra params to permit, append them to the sanitizer.
  # def configure_account_update_params
  #
  #   devise_parameter_sanitizer.permit(:account_update, keys: [:email, :password, :mws_access_key_id])
  # end

  # The path used after sign up.
  # def after_sign_up_path_for(resource)
  #   # super(resource)
  # end

  # The path used after sign up for inactive accounts.
  # def after_inactive_sign_up_path_for(resource)
  #   super(resource)
  # end

  # Build a devise resource passing in the session. Useful to move
  # temporary session data to the newly created user.
  def build_resource(hash = {})
    self.resource = resource_class.new_with_session(hash, session)
  end

  def update_resource(resource, params)
    if params[:password].blank? && params[:password_confirmation].blank?
      params.delete(:password)
      params.delete(:password_confirmation)

      resource.update_without_password(params)
    else
      resource.update_with_password(params)
    end

    if resource.key_changed(params)
      CheckUserMwsValidWorker.perform_async(resource.id)
    end
  end

  private

  def current_token
    request.env['warden-jwt_auth.token']
  end

  def sign_up_params
    # params.require(:user).permit(:email, :password, :password_confirmation, :company_id, :role_id)
    params.require(:user).permit(:first_name, :last_name, :email, :password, :password_confirmation, :jti, :coupon_code, company_attributes: [:name])
  end
end
