class Api::V2::AffiliatesController < ActionController::API
  before_action :authenticate_user!
  def index
    @affiliates = current_user.affiliates
    render json: {
      affiliates: @affiliates.as_json
    }
  end

  def add_affiliates_to_manager
    affiliates = User.where(id: params[:affiliate_ids])
    affiliate_manager = User.find_by(id: params[:affiliate_manager_id])
    affiliates.update_all(affiliate_manager_id: affiliate_manager.id)
    render json: {
      affiliate_manager: affiliate_manager
    }
  end

  def remove_affiliates
    affiliates = User.where(id: params[:affiliate_ids])
    affiliate_manager = User.find_by(id: params[:affiliate_manager_id])
    affiliates.update_all(affiliate_manager_id: nil)
    render json: {
      affiliate_manager: affiliate_manager
    }
  end
end
