class UsersController < ApplicationController
  layout 'application'
  before_action :jwt_authentication_using_jwd_token!, except: :file_for_repricer
  skip_before_action :check_mws_keys, :check_basic_plan, :check_company
  include DeviseAuthHelper

  def edit
    @user = User.find(params[:id])
  end

  def profile
      # @current_user = jwt_authentication_using_jwd_token
      @user = @current_user
      @display_mws_instructions = session.delete(:display_mws_instructions)
      @without_cost_skus = @current_user.seller_skus.valid.where(cost: nil, cost: 0).count
      respond_to do |format|
        format.html
    end
  end

  def plans
  end

  def new
    @user = User.new
    @company = Company.find(params[:company])
  end

  def update
    @user = @current_user
    updated = @user.key_changed(params[:user])
    if params[:user][:password].blank?
      if @user.update(user_params_without_password)
        set_flash_for_user(updated)
        # redirect_to company_path(@user.company_id)
      else
        flash[:notice] = @user.errors.full_messages.join(", ")
        # redirect_to edit_user_path(@user)
      end
    else
      if @user.update(user_params)
        set_flash_for_user(updated)
      else
        flash[:notice] = @user.errors.full_messages.join(", ")
      end
    end

    redirect_to :back
    # @user = User.find(params[:id])
    # if @user.update(user_params)
    #   redirect_to company_path(@user.company_id)
    # else
    #   flash[:notice] = 'User data is not updated'
    # end
  end

  def create
    @user = User.new(user_updateparams)
    if @user.save
      redirect_to company_path(@user.company_id)
    else
      flash[:notice] = 'User was not created.'
      @company = @user.company
      render 'new'
    end
  end

  def destroy
    @user = User.find(params[:id])
    @user.destory
    redirect_to company_path(@user.company_id)
  end

  def sendnotification
    User.all.each do |user|
      weeks = user.get_weeks_last_sign()
      if weeks > 0
        @email = user.email
        UserMailer.send_signin_notification(@email).deliver_later
      end
    end
    UserMailer.send_signin_notification(ENV["ADMIN_EMAIL"]).deliver_later
    render :nothing => true
  end

  def update_warehouse
    user = User.find(params[:warehouse_value])
    user.warehouse_name = params[:warehouse_name]
    user.warehouse_address_line1 = params[:warehouse_address_line1]
    user.warehouse_address_line2 = params[:warehouse_address_line2]
    user.warehouse_city = params[:warehouse_city]
    user.warehouse_state_or_province_code = params[:warehouse_state_or_province_code]
    user.warehouse_postal_code = params[:warehouse_postal_code]
    user.warehouse_country_code = params[:warehouse_country_code]
    user.save
    render json: {'status'=>true}
  end

  def generate_link
    current_user.generate_csv_for_repricing
    redirect_to profile_path, flash: {success: "Link created successfully"}
  end

  def generate_link_for_bqool
    current_user.update(additional_cost: params[:additional_cost])
    file = current_user.generate_csv_for_bqool
    redirect_to file
  end

  def impersonate
    user = User.find(params[:id])
    if true_user.is_owner? || (true_user.is_affiliate_manager && true_user.has_affiliate?(user))
      impersonate_user(user)
      redirect_to params[:auto_ordering] ? react_auto_ordering_path(tab: params[:tab], prev: params[:prev]) : react_catalog_jobs_path
    else
      redirect_to react_catalog_jobs_path, flash: {notice: "You are not allowed to do this action!"}
    end
  end

  def stop_impersonating
    stop_impersonating_user
    return redirect_to react_affiliate_index_path if params[:previous_route]

    if true_user.is_owner?
      redirect_to admin_users_path
    else
      redirect_to react_affiliate_index_path
    end
  end

  def file_for_repricer
    user = User.find_by(id: params[:id])
    if user.nil?
      render json: {
        success: false,
        message: "User not found"
      }
      return
    end
    s3_object = user.generatre_csv_for_repricing

    render json: {
      success: true,
      file_url: s3_object.public_url
    }
  end

  private

  def user_params
    page = params[:page]
    if page.nil? && page != 'profile'
      params.require(:user).permit(:email, :password, :password_confirmation,
                                   :role_id, :walmart_consumer_key,
                                   :walmart_secret_key)
    else
      params.require(:user).permit(:email, :password, :password_confirmation,
                                   :seller_id, :mws_access_token,
                                   :first_name, :last_name,
                                   :walmart_consumer_key, :walmart_secret_key)
    end

  end

  def user_params_without_password
    page = params[:page]
    if page.nil? && page != 'profile'
      params.require(:user).permit(:email, :role_id, :walmart_consumer_key,
                                   :walmart_secret_key, :informed_marketplace_id, :informed_api_key_flag, :informed_marketplace_key)
    else
      params.require(:user).permit(:email, :seller_id, :mws_access_token,
                                   :first_name, :last_name,
                                   :walmart_consumer_key, :walmart_secret_key, :informed_marketplace_id, :informed_api_key_flag, :informed_marketplace_key)
    end

  end

  def user_updateparams
    params.require(:user).permit(:email, :password, :password_confirmation, :role_id, :company_id)
  end

  def set_flash_for_user(data_updated)
    if params[:user][:walmart_consumer_key] || params[:user][:walmart_secret_key]
      if @user.walmart_consumer_key.nil? || @user.walmart_secret_key.nil?
        flash[:error] = @user.errors.full_messages.join(", ")
      else
        flash[:notice] = "Walmart Credentials Update Successful."
      end
    else
      mws_token_updated = @user.mws_token_updated
      @user.reload
      if @user.mws_key_valid
        flash[:notice] = "Edit Successful."
        session[:display_mws_instructions] = mws_token_updated
        @user.update_crendetial_over_repricer
      elsif @user.mws_access_token.blank? and @user.seller_id.blank? and data_updated
        flash[:error] = "It seems we have lost access to your MWS account, please regenerate refresh token and input in the below fields."
      else
        #message = data_updated ? "Your entered amazon credentials seems to be invalid, please update fields with the correct credentials. If you created your amazon account less than 24 hours ago, please come back after a full 24 hours has past." : "Please provide valid MWS credentials before proceeding to next steps."
        flash[:error] = @user.errors.messages[:base]&.join(", ")
      end
    end
  end
end
