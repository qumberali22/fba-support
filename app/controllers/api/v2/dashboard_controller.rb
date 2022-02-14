class Api::V2::DashboardController < ActionController::API
  before_action :authenticate_user!

  def get
    response = {success: true, dashboard: Dashboard.find_by(created_at: Date.current).as_json}
    render json: response
  end

  private

  def update_params
    params[:location_item] = JSON.parse params[:location_item] rescue params[:location_item]
    params.require(:location_item).permit(
      :sellable_quantity,
      :unsellable_quantity,
      :location_id)
  end

end
