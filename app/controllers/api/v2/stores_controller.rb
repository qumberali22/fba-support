# frozen_string_literal: true

# Stores Controller to save store and update marketplaces
class Api::V2::StoresController < ActionController::API
  before_action :authenticate_user!

  def create
    ((render json: { success: false, message: 'Missing parameters.' }, status: 422);return) if params[:store][:auth_token].nil? || params[:store][:region].nil? || params[:store][:seller_id].nil? || params[:store][:name].nil? || params[:store][:authorization_code].nil?
    auth_code = params[:store][:authorization_code]
    params[:store].delete(:authorization_code)
    store = Store.new(store_params)
    store.user_id = current_user.id
    store.platform_type = 'Amazon'
    if store.present?
      if SwitchUserToSpService.new(store).refresh_token(auth_code) == true
        render json: { store: store, message: 'Added store for Amazon.', success: true }, status: 200
      else
        render json: { message: 'Invalid parameters.', success: false }, status: 422
      end
    end
  end

  def update
    store = Store.find_by(id: params[:id])
    ((render json: { success: false, message: 'Store does not exsist.' }, status: 422);return) unless store
    if store.update(store_params)
      render json: { store: store, message: 'Updated Sccessfully.', success: true }, status: 200
    else
      render json: { errors: store.errors, message: 'Not Updated.', success: false }, status: 422
    end
  end

  def stores
    ((render json: { success: false, message: 'Parameters are missing.' }, status: 422);return) unless params['platform_type']
    stores = current_user.stores.where(platform_type: params['platform_type'], user_id: current_user.id)
    render json: { stores: stores, message: 'All stores.', success: true }, status: 200
  end

  def add_walmart_store
    ((render json: { success: false, message: 'Parameters are missing.' }, status: 422);return) if params['store']['seller_id'].blank? || params['store']['auth_token'].blank?
    store = Store.create(user_id: current_user.id, platform_type: 'Walmart')
    if store.update(store_params)
      render json: { message: 'Sccessfully added Walmart store.', success: true }, status: 200
    elsif store.errors.messages[:region].present?
      render json: { message: 'Walmart store already exsists for this user.', success: false }, status: 422
    else
      store.delete
      render json: { message: 'Unable to add store, please verify your credentials!', success: false }, status: 422
    end
  end

  def add_market_places_for_store
    store = Store.find_by(id: params[:id])
    ((render json: { success: false, message: 'Store does not exsist.' }, status: 422);return) unless store
    if params[:store][:marketplace_ids].present?
      params[:store][:marketplace_ids].each do |market_place|
        AmzMarketplace.create(store_id: store.id, marketplace_id: market_place)
      end
      render json: { store: store, message: 'Market places added for this store successfully.', success: true }, status: 200
    else
      render json: { errors: store.erros, message: 'Market places not added.', success: false }, status: 422
    end
  end

  def authorization_for_marketplaces_using_sp_api
    store = Store.find_by(id: params[:id])
    ((render json: { success: false, message: 'Store does not exsist.' }, status: 422);return) unless store
    service = SpApiService.new
    ((render json: { success: false, message: 'Missing parameter.' }, status: 422);return) unless store.refresh_token
    access_token = service.get_access_token(store.refresh_token)
    credentials = service.get_assume_role
    url = "#{ENV['SP_API_BASE_URL']}/sellers/v1/marketplaceParticipations"
    responses = service.signed_request(url, nil, 'GET', credentials, access_token)
    response_array = []
    responses.dig('payload').each do |response|
      response_array << {'id' => response.dig('marketplace', 'id'), 'is_participating' => response.dig('participation', 'isParticipating'), 'has_suspended_listings' => response.dig('participation', 'hasSuspendedListings')}
    end
    if response_array.present?
      render json: { authorized_market_places: response_array, success: true }, status: 200
    else
      render json: { errors: responses['errors'].map{ |e| e['message'] }.join(', '), success: false }, status: 422
    end
  end

  private

  def store_params
    params.require(:store).permit(
      :region,
      :name,
      :seller_id,
      :auth_token,
      :platform_type,
      :marketplace_ids => [],
    )
  end
end
