class Users::ConfirmationsController < Devise::ConfirmationsController
  respond_to :json
  # GET /resource/confirmation/new
  # def new
  #   super
  # end

  # POST /resource/confirmation
  # def create
  #   super
  # end

  # GET /resource/confirmation?confirmation_token=abcdef
  def show
    super
    sign_in(resource)
  end

  # protected

  # The path used after resending confirmation instructions.
  # def after_resending_confirmation_instructions_path_for(resource_name)
  #   super(resource_name)
  # end

  # The path used after confirmation.
  # def after_confirmation_path_for(resource_name, resource)
  #   sign_in(resource)
  #   if signed_in?(resource_name)
  #     render json: { jwt: JWT.encode({ jti: resource.jti }, ENV['jwt_secret_key']), success: true }
  #   else
  #     render json: { message: 'Sign in failed!', success: false }
  #   end
  # end
end
