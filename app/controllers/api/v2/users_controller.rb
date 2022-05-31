class Api::V2::UsersController < ActionController::API
  include ::UsersHelper
  include DeviseAuthHelper
  before_action :authenticate_user!, except: [:walmart_active_accounts]
  before_action :set_user, only: [:update, :cc_info]
  before_action :jwt_authentication_using_jwd_token!, only: [:walmart_active_accounts]

  def index
    if current_user.admin?
      @users = User.all
      total_records = @users.count
      @users = @users.page(params[:page] || 1).per(params[:per_page] || 10)
      response = {
        users: @users,
        total_records: total_records
      }
    else
      response = {
        status: 404,
        message: 'You are not allowed to do this action',
        users: []
      }
    end
    render json: response
  end

  def update_role_id_of_current_user
    ((render json: { status: true, message: 'Invalid parameters!' }, status: 422);return) if params['id'].blank?
    user = User.find_by(id: params['id'])
    if user.update(role_id: 3)
      ((render json: { status: true, message: 'Changed to Warehouse Successfully!' }, status: 200);return)
    else
      ((render json: { status: true, message: "Role couldn't not be updated!" }, status: 422);return)
    end
  end

  def logged_in_user
    return unless current_user
    url = ENV["REPRICER_BASE_URL"] + "users/is-data-synced/?_id=" + current_user.id.to_s
    begin
      response = HTTParty.get(url)

      if response['error']
        repricer = {
          is_repricer_data_synced: false
        }
      else
        repricer = {
          is_repricer_data_synced: response['dataSynced'],
          is_repricer_enabled: response['repricerEnabled'],
          is_repricer_live: response['isRepricerLive']
        }
      end
    rescue => e
      repricer = {
          is_repricer_data_synced: false
      }
    end
    response_for_logged_in_user = current_user.as_json
    response_for_logged_in_user.merge!({ repricer: repricer })
    render json: { current_user: response_for_logged_in_user}, status: 200 if current_user
  end

  def impersonate
    user = User.find(params[:id])
    if current_user.is_owner? || (current_user.is_affiliate_manager && current_user.has_affiliate?(user))
      render json: { impersonated_jwt: JWT.encode({ jti: user.jti, sub: user.id, scp: 'user', aud: nil, iat: Time.now.to_i, exp: (Time.now + 20.hour).to_i }, ENV['jwt_secret_key']), success: true }, status: 200
    else
      render json: { message: 'You are not allowed to do this action!', success: false }, status: 401
    end
  end

  def walmart_active_accounts
    payload = {
      client_id: current_user.walmart_consumer_key,
      is_admin: current_user.is_owner?,
      status: params[:status]
    }
    if Rails.env.production?
      response = HTTParty.post(ENV["LISTER_APP_URL"] + "/api/update_active_accounts", body: payload.to_json, headers: { 'Content-Type' => 'application/json', })
      puts response.parsed_response
    else
      return true
    end
    if response.parsed_response["success"]
      return true
    else
      errors.add(:base, response.parsed_response["message"])
      return false
    end
  end

  def update
    @user.update(user_params)
    render json: {status: true, message: 'Updated Successfully!', user: @user.as_json}, status: 200
  end

  def cc_info
    ((render json: {status: false, message: 'Missing Parameter!'}, status: 422);return) if params[:users_data].blank?
    users_data = @user.users_data
    @user.update_columns(users_data: users_data.present? ? users_data + ",#{params[:users_data].to_s}" : params[:users_data].to_s)
    render json: {status: true, message: "Updated Successfully!", user: @user}, status: 200
  end

  def add_vendor
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    vendor = user.vendors.create(vendor_params)
    if vendor.save
      response = {
        vendor: vendor,
        message: "Vendor Created successfully!",
        status: 200
      }
    else
      response = {
        message: vendor.errors.full_messages,
        status: 404
      }
    end
    render json: response
  end

  def remove_account
    user = User.find_by(id: params[:id]).presence || current_user
    user.destroy
    render json: ({
      success: true,
      user: user
    }), status: 200
  end

  def all_users
    users = if current_user.admin? || current_user.owner_worker?
              User.all
            elsif current_user.is_affiliate_manager?
              current_user.affiliates
            elsif current_user.worker_of_affiliate?
              current_user.warehouse_manager.affiliates
            else
              []
            end
    render json: {success: true, users: users_hash(users)}
  end

  def users_for_pending_po_indices
    users = User.joins(vendors: :pending_po_indices).distinct
    render json: {success: true, users: users_hash(users)}
  end

  def referral_users
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    user_referrals = user.referrals
    invitation_link = "#{ENV['WEBSITE_BASE_URL']}#{new_user_registration_path}?code=#{user.referral_code}"
    returnable_referrals = user_referrals.page(params[:page] || 1).per(params[:per_page] || 10)
    render json: {
      success: true,
      total_records: user_referrals.count,
      invitation_link: invitation_link,
      user_referrals: returnable_referrals.as_json(set_stats: true) }
  end

  def add_credit
    ((render json: {status: false, message: 'Missing Parameter!'}, status: 422);return) if params[:credit_amount].nil?
    user = User.find(params[:id])
    user.update_attributes(credit_amount: user.credit_amount.to_f + params[:credit_amount].to_f)
    ppoi = PendingPoIndex.find(params[:pending_po_index_id])
    ppoi.update(is_credit_added: true, credit_issued: params[:credit_amount].to_f, credit_issued_at: Time.now, warehouse_received_amount: params[:warehouse_received_cost_in_units].to_f)
    render json: {status: true, message: 'Updated Successfully!', pending_po_index: ppoi.as_json(), user: user}, status: 200
  end

  def add_lms_id
    current_user.update(lms_student_id: params[:lms_student_id])
    UserMailer.notify_for_lms_lifter(current_user).deliver_now
    render json: {status: true, message: 'Success'}, status: 200
  end

  def credit_summary
    user = User.find_by_id(params[:id])
    ((render json: { status: false, message: 'Invalid User!' }, status: 422);return) if user.nil?
    summary_data = []
    user.pending_po_indices.where(charged: true).order('charged_at asc').each do |ppoi|
      summary_data << credit_summary_hash(ppoi)
    end
    render json: { status: true, summary_data: summary_data, remaining_balance: user.credit_amount.to_f }, status: 200
  end

  def credit_summary_hash(ppoi)
    {
      order_id: ppoi.order_id, po_code: ppoi.po_code || ppoi.po_name,
      charged: ppoi.charged, charged_amount: ppoi.charged_amount, charged_at: ppoi.charged_at,
      credit_issued: ppoi.credit_issued,
      credit_issued_at: ppoi.credit_issued_at,
      charged_by_card: ppoi.charged_by_card,
      credit_used: ppoi.credit_used,
      warehouse_received_amount: ppoi.warehouse_received_amount.to_f
    }
  end

  def quickbooks_auth
    creds = quickbooks_creds('dd_llc')
    update_qb_credentials(creds)
    render json: { success: true, message: 'Authorised Successfully!' }, status: 200
  end

  def distro_quickbooks_auth
    creds = quickbooks_creds('distro')
    update_qb_credentials(creds)
    render json: { success: true, message: 'Authorised Successfully!' }, status: 200
  end

  def affiliate_quickbooks_auth
    creds = quickbooks_creds('affiliates')
    update_qb_credentials(creds)
    ReplicateAllCardsWorker.perform_async(current_user.id)
    render json: { success: true, message: 'Authorised Successfully!' }, status: 200
  end

  def logistics_quickbooks_auth
    creds = quickbooks_creds('logistics')
    update_qb_credentials(creds)
    render json: { success: true, message: 'Authorised Successfully!' }, status: 200
  end

  def update_qb_credentials(creds)
    oauth_client = quickbook_client(creds)
    ((render json: { status: false, message: 'Quickbook account not found!' }, status: 422);return) if oauth_client.nil?

    result = oauth_client.token.get_bearer_token(params[:code])
    creds.update(
      { access_token: result.access_token,
        expires_at: (DateTime.now + (result.expires_in / 60 / 60).to_i.hours),
        refresh_token: result.refresh_token,
        x_refresh_token_expires_at: (DateTime.now + (result.x_refresh_token_expires_in / 60 / 60).to_i.hours),
        realm_id: params[:realmId] }
    )
  end

  # def ss_new_jersey_inc_quickbooks_auth
  #   oauth_client = IntuitOAuth::Client.new(ENV['NEW_JERSEY_LLC_OAUTH_CLIENT_ID'], ENV['NEW_JERSEY_LLC_OAUTH_CLIENT_SECRET'], ENV['NEW_JERSEY_LLC_QUICKBOOK_REDIRECT_URI'], Rails.env)
  #   result = oauth_client.token.get_bearer_token(params[:code])
  #   Quickbook.create({creds_for: 'ss_new_jersey_inc', access_token: result.access_token, expires_at: (DateTime.now + (result.expires_in/60/60).to_i.hours), refresh_token: result.refresh_token, x_refresh_token_expires_at: (DateTime.now + (result.x_refresh_token_expires_in/60/60).to_i.hours), realm_id: params[:realmId]})
  #   render json: {success: true, message: "Authorised Successfully!"}, status: 200
  # end

  private

  def quickbook_client(creds)
    return nil if creds.nil?

    IntuitOAuth::Client.new(creds.client_id, creds.client_secret, creds.redirect_url, Rails.env)
  end

  def quickbooks_creds(creds_for)
    return Quickbook.where(creds_for: creds_for).last unless creds_for.include?('affiliates')

    affiliate_manager_id = current_user.is_affiliate_manager ? current_user.id : current_user.affiliate_manager&.id
    affiliate_manager_id = current_user.id if affiliate_manager_id.nil?
    Quickbook.where(creds_for: creds_for, user_id: affiliate_manager_id).last
  end

  def vendor_params
    params[:vendor] = JSON.parse(params[:vendor])
    params.require(:vendor).permit(:name)
  end

  def set_user
    @user = User.find_by(id: params[:id])
    ((render json: { success: false, message: 'User is not valid.' }, status: 422);return) unless @user
  end

  def user_params
    params[:user] = JSON.parse(params[:user]) rescue  params[:user]
    params.require(:user).permit(
      :auto_ordering_auth_token,
      :is_walmart_plus_account,
      :columns_not_required_for_amazon_file,
      :columns_not_required_for_walmart_file,
      :pdf_image_url,
      :handling_time
    )
  end
end
