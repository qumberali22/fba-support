class Api::V2::FbaRemovalOrdersController < ActionController::API
  before_action :authenticate_user!

  def index
    render json: {
      fba_removal_orders: current_user.fba_fulfillment_removal_order_details.as_json(current_user: current_user)
    }
  end

end
