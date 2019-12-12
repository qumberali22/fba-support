class Api::V2::AffiliatesController < ActionController::API
  before_action :authenticate_user!
  def index
    @affiliates = current_user.affiliates
    render json: {
      affiliates: @affiliates.as_json
    }
  end

  def create
    @affiliate_manager = User.new(affiliate_manager_params)
    if @affiliate_manager.save
      role = Role.where(name: "Buyer").first_or_create
      @affiliate_manager.update(is_affiliate_manager: true, role_id: role.id)
      UserMailer.password_reset_for_affiliate(@affiliate_manager).deliver_now
      response = {
        status: 200,
        affiliate_manager: @affiliate_manager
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

  def users_to_be_affiliated
    users = User.where(affiliate_manager_id: nil)
    render json: {
      users: users
    }
  end

  private

  def affiliate_manager_params
    params[:affiliate_manager].permit(:email, :password, :first_name, :last_name)
  end
end
