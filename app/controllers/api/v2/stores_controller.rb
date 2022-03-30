# frozen_string_literal: true

# Stores Controller to save store and update marketplaces
class Api::V2::StoresController < ActionController::API
  before_action :authenticate_user!

  def create
    store = Store.create(store_params)
    if store.update(user_id: current_user.id)
      render json: { store: store, success: true }, status: 200
    else
      render json: { message: store.erros, success: false }, status: 422
    end
  end

  def update
    store = Store.find_by(user_id: current_user.id, aws_region: params[:aws_region])
    ((render json: { success: false, message: 'Store does not exsist' }, status: 422);return) unless store
    if store.update(store_params)
      render json: { store: store, message: 'Updated Sccessful', success: true }, status: 200
    else
      render json: { errors: store.erros, message: 'Not Updated', success: false }, status: 422
    end
  end

  #now creating the marketplaces for a store /stores/1
  def add_market_places_for_store
    store = Store.find_by(id: params[:id])
    ((render json: { success: false, message: 'Store does not exsist' }, status: 422);return) unless store
    market_places = params[:marketplace_id].split
    market_places.each do |market_place|
      azm_market_place = AmzMarketplace.new(store_id: store.id, marketplace_id: market_place)
      if azm_market_place.save
        render json: { amz_marketplaces: azm_market_place, success: true }, status: 200
      else
        render json: { errors: azm_market_place.erros, success: false }, status: 422
      end
    end
  end

  private

  def store_params
    params.require(:store).permit(
      :aws_region,
      :refresh_token,
      :name,
      :seller_id,
      :auth_token
    )
  end
end
