class ApplicationController < ActionController::Base
  # Prevent CSRF attacks by raising an exception.
  # For APIs, you may want to use :null_session instead.
  include ActionController::RequestForgeryProtection
  protect_from_forgery with: :null_session, unless: -> { request.format.json? }

  rescue_from ActiveRecord::RecordNotFound, :with => :render_not_found
  rescue_from ActionController::RoutingError, :with => :render_not_found
  rescue_from ActionController::InvalidAuthenticityToken, with: :invalid_auth_token
  before_action :configure_permitted_parameters, if: :devise_controller?
  before_action :check_mws_keys, :check_basic_plan, :check_company, :is_data_synced
  
  before_action :current_user, if: :json_request?

  respond_to :json

  impersonates :user

  def check_mws_keys
    return unless current_user
    return if check_walmart_controllers

    qb_creds, c_name = current_user.qb_credentials()
    if current_user.admin? || current_user.is_affiliate_manager || (true_user && true_user.is_owner?) || current_user.warehouse_worker?
      # DO NOTHING
    elsif !(current_user.valid_subscription) && current_user.qb_subscription.present? && (current_user.qb_subscription.charge_status != "CAPTURED") && (qb_creds&.source_id.present?)
      redirect_to react_payments_path, flash: { alert: "Your subscription payment is declined, please add a valid payment details (Credit Card)!"} if current_user.is_not_special_user?
    elsif !(current_user.valid_subscription) || current_user.qb_subscription.blank?
      redirect_to react_payments_path, flash: { alert: "Seems like your subscription has expired! Please add valid payment details to re-subscribe and use our features!"} if current_user.is_not_special_user?
      return
    elsif !(current_user.mws_key_valid)
      redirect_to profile_path, flash: { alert: "Please provide MWS credentials before proceeding to next steps. "} unless params[:controller] == "react/drop_ships"
      return
    end
  end

  def check_walmart_controllers
    controller = params[:controller]
    controller == "react/lister" || controller == "react/auto_ordering"
  end

  def check_basic_plan
    return unless current_user
    return if (true_user != current_user)

    if (current_user.normal_user? and current_user.with_basic_plan? and current_user.is_not_special_user?)
      redirect_to react_payments_path, flash: {notice: "You are currently on the 'Basic' plan which only allows access to Catalog Analyzer. Please upgrade to 'Professional Plan' to use this page. "}
      return
    end
  end

  def is_data_synced
    return unless current_user
    url = ENV["REPRICER_BASE_URL"] + "users/is-data-synced/?_id=" + current_user.id.to_s
    begin
      response = HTTParty.get(url)

      if response['error']
        @is_repricer_data_synced = false
      else
        @is_repricer_data_synced = response['dataSynced']
        @is_repricer_enabled = response['repricerEnabled']
        @is_repricer_live = response['isRepricerLive']
      end
    rescue => e
      @is_repricer_data_synced = false
    end
  end

  def dashboard
  end

  # def after_sign_in_path_for(resource)
  #   super
  #   sign_in(resource)
  #   if current_user.first_name.empty? || current_user.last_name.empty?
  #     flash[:alert] = "Please input name!"
  #   else
  #     flash[:alert] = "Signed in successfully!"
  #   end
  #   # render json: { user: current_user, success: true}
  # end

  def self.skip_params_parsing(*paths)
    ActionDispatch::ParamsParser.skipped_paths += Array.wrap(paths).flatten
  end

  def back_to_plan_without_subscribe
    if !current_user.active
      redirect_to '/stripe_notification'
    end
  end

  def render_not_found
    render :file => "/public/404.html",  :status => 404
  end

  def configure_permitted_parameters
    added_attrs = %i[first_name last_name email password password_confirmation  seller_id mws_access_token mws_market_place_id ]
    devise_parameter_sanitizer.permit :account_update, keys: added_attrs
  end

  def mws_valid_check(user_id)
    user = User.find(user_id)
    unless user.nil? || user.mws_key_valid == false
      redirect_to :back
    end
  end

  def authenticate_manager
    unless current_user && current_user.admin?
      redirect_to destroy_user_session_path, :method => :delete
    end
  end

  def authenticate_admin
    unless current_user && current_user.admin?
      redirect_to react_catalog_jobs_path, notice: "You are not allowed to do this action"
    end
  end

  def authenticate_owner
    unless current_user &&current_user.is_owner?
      redirect_user_to_catalog_page
    end
  end

  def authenticate_user_shold_not_be_a_worker
    if current_user &&current_user.worker?
      redirect_user_to_catalog_page
    end
  end

  def authenticate_distro_user
    unless (['mikeakrel@gmail.com', 'steven@wraithco.com'].include?(current_user.email))
      redirect_user_to_catalog_page
    end
  end

  def authenticate_daily_distro
    unless current_user && current_user.is_owner_repricer?
      redirect_user_to_catalog_page
    end
  end

  def authenticate_affiliate_manager_or_owner
    unless current_user && (current_user.is_affiliate_manager? || current_user.is_owner?)
      redirect_user_to_catalog_page
    end
  end

  def authenticate_user_should_not_be_a_worker
    if current_user.warehouse_worker? or current_user.worker?
      redirect_user_to_catalog_page
    end
  end

  def authenticate_user_should_not_be_a_owner
    if current_user &&current_user.is_owner?
      redirect_user_to_catalog_page
    end
  end

  def authenticate_is_owner_warehouse
    if current_user.is_owner_warehouse || current_user.email == 'mikeakrel@gmail.com'

    else
      redirect_user_to_catalog_page
    end
    end

  def redirect_user_to_catalog_page
    redirect_to react_catalog_jobs_path, notice: "You are not allowed to do this action"
  end

  def mobile_device?
    if session[:mobile_param]
      session[:mobile_param] == "1"
    else
      request.user_agent =~ /Mobile|webOS/
    end
  end

  def check_company
    return unless current_user

    redirect_to react_companies_path if current_user.company.blank? and current_user.is_not_special_user?
  end

  def json_request?
    request.format.json?
  end
  # Use api_user Devise scope for JSON access
  def authenticate_user!(*args)
    super and return unless args.blank?
    json_request? ? authenticate_api_user! : super
  end
  def invalid_auth_token
    respond_to do |format|
      format.html { redirect_to sign_in_path, 
                    error: 'Login invalid or expired' }
      format.json { head 401 }
    end
  end
  # So we can use Pundit policies for api_users
  def current_user
    @current_user ||= warden.authenticate(scope: :user)
  end

end
