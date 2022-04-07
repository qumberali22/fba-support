# frozen_string_literal: true

# Stores Controller to save store and update marketplaces
class Api::V2::StoresController < ActionController::API
  before_action :authenticate_user!

  def create
    auth_code = params[:store][:authorization_code]
    params[:store].delete(:authorization_code)
    store = Store.create(store_params)
    if store.update(user_id: current_user.id)
      SwitchUserToSpService.new(store).refresh_token(auth_code)
      render json: { store: store, success: true }, status: 200
    else
      render json: { message: store.errors, success: false }, status: 422
    end
  end

  def update
    store = Store.find_by(id: params[:id])
    ((render json: { success: false, message: 'Store does not exsist' }, status: 422);return) unless store
    if store.update(store_params)
      render json: { store: store, message: 'Updated Sccessful', success: true }, status: 200
    else
      render json: { errors: store.errors, message: 'Not Updated', success: false }, status: 422
    end
  end

  def add_walmart_store
    ((render json: { success: false, message: 'User not exsist' }, status: 422);return) unless current_user
    if current_user.update(store_params)
      render json: { message: 'Sccessfully added Walmart store', success: true }, status: 200
    else
      render json: { message: 'Not added the walmart store', success: false }, status: 422
    end
  end

  def add_market_places_for_store
    store = Store.find_by(id: params[:id])
    ((render json: { success: false, message: 'Store does not exsist' }, status: 422);return) unless store
    if params[:store][:marketplace_ids].present?
      params[:store][:marketplace_ids].each do |market_place|
        azm_market_place = AmzMarketplace.new(store_id: store.id, marketplace_id: market_place)
      end
      render json: { store: store, message: 'Market places added for this store Sccessfully', success: true }, status: 200
    else
      render json: { errors: store.erros, message: 'Market places not added', success: false }, status: 422
    end
  end

  def authorization_for_marketplaces_using_sp_api
    store = Store.find_by(id: params[:id])
    ((render json: { success: false, message: 'Store does not exsist' }, status: 422);return) unless store
    service = SpApiService.new
    access_token = service.get_access_token(store.refresh_token)
    credentials = service.get_assume_role
    url = "#{ENV["SP_API_BASE_URL"]}/sellers/v1/marketplaceParticipations"
    responses = service.signed_request(url, nil, "GET", credentials, access_token)
    response_array = []
    responses.dig('payload').each do |response|
      response_array << {"id" => response.dig('marketplace', 'id'), "is_participating" => response.dig('participation', 'isParticipating'), "has_suspended_listings" => response.dig('participation', 'hasSuspendedListings')}
    end
    if response_array.present?
      render json: { authorized_market_places: response_array, success: true }, status: 200
    else
      render json: { errors: response["errors"].map{|e| e["message"]}.join(", "), success: false }, status: 422
    end
  end

  private

  def store_params
    params.require(:store).permit(
      :region,
      :name,
      :seller_id,
      :auth_token,
      :walmart_consumer_key, 
      :walmart_secret_key,
      :platform_type,
      :marketplace_ids => [],
    )
  end
end
