class Api::V2::StoresController < ActionController::API
  before_action :authenticate_user!
  
  def create
    store = Store.new(user_id: current_user.id, aws_region: params['aws_region'])
    if store.save
      render json: {store: store, success: true}, status: 200
    else
      render json: {message: store.erros, success: false}, status: 422
    end
  end
  #updating for a store /stores
  def update_store
    store = Store.find_by(user_id: current_user.id, aws_region: params[:aws_region])
    ((render json: {success: false, message: 'Store does not exsist'}, status: 422);return) unless store
    if store.update(store_params)
      render json: {store: store, message: 'Updated Sccessful', success: true}, status: 200
    else
      render json: {message: store.erros, message: 'Not Updated', success: false}, status: 422
    end
  end

  #now creating the marketplaces for a store /stores/1
  def add_market_places_for_store
    store = Store.find_by(id: params[:id])
    ((render json: {success: false, message: 'Store does not exsist'}, status: 422);return) unless store
    market_places = params[:marketplace_id].split
    if market_places.count < 2
      azm_market_place = store.amz_marketplaces.new(store_id: store.id, marketplace_id: params[:marketplace_id])
      if azm_market_place.save
        render json: {amz_marketplaces: azm_market_place, success: true}, status: 200
      else
        render json: {message: azm_market_place.erros, success: false}, status: 422
      end
    else
      market_places.each do |market_place|
        azm_market_place = store.amz_marketplaces.new(store_id: store.id, marketplace_id: market_place)
        if azm_market_place.save
          render json: {amz_marketplaces: azm_market_place, success: true}, status: 200
        else
          render json: {message: azm_market_place.erros, success: false}, status: 422
        end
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