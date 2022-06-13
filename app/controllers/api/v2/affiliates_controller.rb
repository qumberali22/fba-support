class Api::V2::AffiliatesController < ActionController::API
  include ::UsersHelper
  before_action :authenticate_user!, except: [:manager]
  def index
    user = User.find(params[:affiliate_manager_id]) if params[:affiliate_manager_id] && current_user.is_owner?
    @users = if user.present?
               users = User.where(affiliate_manager_id: user.id)
               users = users.or(User.where(id: user.id)) if user.mws_key_valid
               users
             elsif current_user.is_owner?
               User.all
             else
               users = User.where(id: current_user.affiliates.ids - [current_user.id])
               users = User.where(id: current_user.id) if current_user.mws_key_valid && users.blank?
               users
             end

    filter_records
    sort_records
    total_records = @users.count
    render json: {
      users: @users.page(params[:page] || 1).per(params[:per_page] || 10).as_json({affiliates: true, start_date: params[:start_date], end_date: params[:end_date]}),
      roles: Role.all,
      affiliate_managers: User.affiliate_manager_information,
      total_records: total_records
    }
  end

  def update_affiliate_address
    affiliate_address = Address.find_or_create_by(addressable_type: 'Affiliate', addressable_id: current_user.id)
    affiliate_address.update(affiliate_address_params)
    render json: {
      success: true,
      affiliate_address: affiliate_address,
      status: 200
    }
  end

  def affiliate_address
    user_id = current_user.affiliate_manager.present? ? current_user.affiliate_manager.id : current_user.id
    affiliate_address = Address.find_by(addressable_type: 'Affiliate', addressable_id: user_id)
    render json: {
      success: true,
      affiliate_address: affiliate_address,
      status: 200
    }
  end

  def list_all_users
    @users = User.joins(:company)
    filter_records
    sort_records

    total_records = @users.count
    render json: {
      users: @users.page(params[:page] || 1).per(params[:per_page] || 10),
      roles: Role.all,
      affiliate_managers: User.affiliate_manager_information,
      total_records: total_records
    }
  end

  def all_affiliates
    @users = User.where.not(role_id: 5).affiliate_managers
    render json: {
      affiliate_managers: users_hash(@users)
    }
  end

  def affiliate_users
    ((render json: { success: false, message: 'Incorrect parameter.' }, status: 422); return) if params[:affiliate_manager_id].blank?
    user = current_user.is_owner? ? User.find_by(id: params[:affiliate_manager_id]) : current_user
    affiliates = user.affiliates
    affiliates = affiliates.to_a.push(user) if user.mws_key_valid
    render json: {
      affiliate_users: users_hash(affiliates)
    }
  end

  def all_users_of_affiliate
    user = User.where.not(role_id: 5).find(params[:affiliate_manager_id]) if params[:affiliate_manager_id] && current_user.is_owner?
    @users = if user.present?
                users = User.where(affiliate_manager_id: user.id).where.not(role_id: 5)
                users = users.or(User.where(id: user.id)) if user.mws_key_valid
                users
             elsif current_user.is_owner?
                User.all.where.not(role_id: 5)
             else
                users = User.where(affiliate_manager_id: current_user.id).where.not(role_id: 5)
                users = users.or(User.where(id: current_user.id)) if current_user.mws_key_valid
                users
             end

    total_records = @users.count
    render json: {
      users: @users.as_json({for_drop_down: true}),
      roles: Role.all,
      affiliate_managers: User.affiliate_manager_information,
      total_records: total_records
    }
  end

  def create
    @affiliate_manager = User.new(affiliate_manager_params)
    @affiliate_manager.skip_confirmation!
    ((render json: { success: false, message: 'This company name already exsist. Please try for with some other name.' }, status: 422); return) if Company.find_by(name: params[:company_name])
    if @affiliate_manager.save
      role = Role.where(name: "Buyer").first_or_create
      @affiliate_manager.update(is_affiliate_manager: true, role_id: role.id)
      affiliate_manager_company = Company.create(name: params[:company_name], user_ids: @affiliate_manager.id)
      UserMailer.password_reset_for_affiliate(@affiliate_manager).deliver_now
      response = {
        status: 200,
        affiliate_manager: @affiliate_manager,
        company_name: affiliate_manager_company.name
      }
    elsif @affiliate_manager.errors.full_messages.join(", ").include?('Email has already been taken')
      @affiliate_manager = User.find_by(email: @affiliate_manager.email)
      @affiliate_manager.update(is_affiliate_manager: true)
      response = {
        status: 200,
        message: "#{@affiliate_manager.email} was already present! We have made that user an affiliate manager!"
      }
    else
      response = {
        status: 404,
        message: @affiliate_manager.errors.full_messages.join(", ")
      }
    end
    render json: response
  end

  def add_affiliates_to_manager
    affiliates = User.where(id: params[:affiliate_ids])
    affiliate_manager = User.find_by(id: params[:affiliate_manager_id])
    affiliates.update_all(affiliate_manager_id: affiliate_manager.id)
    ReplicateAllCardsWorker.perform_async(affiliate_manager.id) if affiliate_manager.master_shipment_enabled
    render json: {
      status: 200,
      affiliate_manager: affiliate_manager
    }
  end

  def remove_affiliates
    affiliate = User.find_by(id: params[:id])
    affiliate.update(affiliate_manager_id: nil, with_new_qb_account: false)
    render json: {
      success: true,
      affiliate: affiliate
    }
  end

  def update_profit_percentage
    user = User.find_by(id: params[:user_id])
    ((render json: {success: false, message: "Invalid User Id."}, status: 404);return) unless user
    user.update(profit_percentage: params[:profit_percentage])
    ((render json: {success: true, message: "Profit Percentage Updated Successfully!"}, status: 200);return)
  end

  def users_to_be_affiliated
    users = User.where(affiliate_manager_id: nil)
    render json: {
      users: users
    }
  end

  def generate_csv_for_affiliates
    affiliate_manager = User.find_by(id: params[:id])
    begin
      csv_file_url = affiliate_manager.generate_csv_for_affiliates

      render json: {
        status: 200,
        file_url: csv_file_url
      }
    rescue => e
      render json: {
        status: 404,
        message: "File cannot be generated, please try again later!"
      }
    end
  end

  def affiliate_managers
    ((render json: { success: false ,message: 'Sorry you don\'t have access to perform this operation' }, status: 422);return) unless current_user.is_owner?
    render json: {success: true, affiliate_managers: User.affiliate_managers.as_json({affiliates: true}), message: 'Successfully fetched affiliate managers.'}
  end

  def affiliate_manager_graph_data
    manager = User.affiliate_managers.find_by(id: params[:id])
    ((render json: { success: false ,message: 'No such affiliate manager.' }, status: 422);return) unless manager.present?
    affiliates = manager.affiliates
    valid_affiliates = affiliates.valid_users
    invalid_affiliates = affiliates.invalid_users
    sales_data = FetchDateWiseFinancialStats.new(30).last_n_days_stats(valid_affiliates.pluck(:id))
    render json: {success: true, total_count: affiliates.count, active_count: valid_affiliates.count, inactive_count: invalid_affiliates.count, sales_data: sales_data[:stats], avg_units_sold: sales_data[:avg_units_sold], avg_profit: sales_data[:avg_profit]}
  end

  def presiged_url
    Aws.config[:s3] = {
      region: 'us-west-1',
      credentials: Aws::Credentials.new(
        ENV['AWS_ACCESS_KEY_ID'],
        ENV['AWS_SECRET_ACCESS_KEY']),
        retry_limit: 0
      }
    presigner = Aws::S3::Presigner.new(client: Aws::S3::Client.new)

    amz_params = {
      bucket: ENV["AWS_BUCKET_SALE_SUPPORT_LOGOS"],
      key: params[:file_name],
      content_type: params[:content_type],
      acl: 'public-read',
      expires_in: 86400,
    }

    url = presigner.presigned_url(:put_object, amz_params)
    render json: {
      url: url,
    }
  end

  def add_qb
    ((render json: { success: false, message: 'You are not allowed to do this action!' }, status: 422);return) unless current_user.master_shipment_enabled
    ((render json: { success: false, message: 'Incorrect Params!' }, status: 422);return) if params['client_id'].blank? || params['client_secret'].blank?
    user_id = current_user.is_affiliate_manager ? current_user.id : current_user.affiliate_manager&.id
    user_id = current_user.id if current_user.is_owner?
    new_qb = Quickbook.find_or_create_by(creds_for: 'affiliates', user_id: user_id)
    new_qb.update(client_id: params['client_id'], client_secret: params['client_secret'], redirect_url: "#{ENV['API_URL']}api/v2/affiliate_quickbooks_auth")
    oauth_client = IntuitOAuth::Client.new(new_qb.client_id, new_qb.client_secret, new_qb.redirect_url, Rails.env)
    scopes = ['com.intuit.quickbooks.accounting', 'com.intuit.quickbooks.payment']
    authorization_code_url = oauth_client.code.get_auth_uri(scopes)
    render json: { auth_url: authorization_code_url, message: 'Updated Successfully!', success: true}, status: 200
  end

  def quickbook
    ((render json: { success: false, message: 'You are not allowed to do this action!' }, status: 422);return) unless current_user.master_shipment_enabled
    user_id = current_user.is_affiliate_manager ? current_user.id : current_user.affiliate_manager&.id
    user_id = current_user.id if current_user.is_owner?
    qb = Quickbook.where(creds_for: 'affiliates', user_id: user_id).select(:client_secret, :client_id, :realm_id).last
    ((render json: { success: false, message: 'Quickbook for user doesnt exist!' }, status: 422);return) if qb.nil?
    render json: { quickbook: qb, success: true }, status: 200
  end

  def manager
    ((render json: { success: false, message: "Incorrect Params!" }, status: 422);return) if params['emails'].blank?
    response = []
    emails = params['emails']
    emails.each do |email|
      user = User.find_by(email: email)
      message = if user&.affiliate_manager&.email == 'mikeakrel@gmail.com'
                  'mikeakrel@gmail.com'
                else
                  'steven@dailydistro.com'
                end
      response << { email: email, affiliate_manager: message }
    end
    (render json: { success: true, data: response }, status: 200)
  end

  private

  def affiliate_address_params
    params.require(:address).permit(
        :title,
        :address_line_1,
        :address_line_2,
        :city,
        :zipcode,
        :state_or_province,
        :country,
        :default_address,
        :_destroy
    )
  end

  def affiliate_manager_params
    params[:affiliate_manager] = JSON.parse(params[:affiliate_manager])
    params[:affiliate_manager].permit(:email, :password, :first_name, :last_name, :company_name)
  end

  def filter_records
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0
    format_filters
    filters.each do |filter|
      @users = @users.where('lower(first_name) LIKE :search_term OR lower(last_name) LIKE :search_term OR lower(email) LIKE :search_term OR lower(companies.name) LIKE :search_term', search_term: "%#{filter[:value].downcase}%") if filter[:field] == "keyword" and filter[:value].present?
      @users = @users.where(is_affiliate_manager: filter[:value]) if (filter[:field] == "is_affiliate_manager" and filter[:value].present?)
      @users = @users.where(role_id: filter[:value]) if (filter[:field] == "role_id" and filter[:value].present?)
    end
  end

  def format_filters
    params[:filters_hash][:filters].each do |filter|
      if filter[:field] == "status" or filter[:field] == "condition"
        next unless filter[:value].present?
        filter[:value] = [filter[:value]] if !(filter[:value].kind_of?(Array))#converting single string search to array to make search uniform with IN Operator for queries
        filter[:value] = filter[:value].select{|val| val.present? }
      end
    end
  end

  def sort_records
    sortOptions = params[:filters_hash][:sortOptions] || {};
    return if sortOptions.length <= 0

    order_string = FiltersService.get_order_string_for_invoies sortOptions

    if order_string != ''
      @users = @users.order(order_string)
    end
  end

end
