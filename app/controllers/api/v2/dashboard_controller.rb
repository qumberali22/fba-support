class Api::V2::DashboardController < ActionController::API
  before_action :authenticate_user!

  def get
    response = {success: true, dashboard: Dashboard.find_by(dashboard_date: Date.current).as_json,
                arrived_units_graph: arrived_shipments_units_graph,
                shipped_units_graph: shipped_shipments_units_graph}
    render json: response
  end

  def arrived_shipments_units_graph
    dash_board = Dashboard.where(user_id: current_user.id).last(7).pluck(:dashboard_date ,:recieved_unit)
    arrived_total_sum = 0
    stats_for_graph(arrived_total_sum,dash_board)
  end

  def shipped_shipments_units_graph
    dash_board = Dashboard.where(user_id: current_user.id).last(7).pluck(:dashboard_date ,:shipped_unit)
    shipped_total_sum = 0
    stats_for_graph(shipped_total_sum,dash_board)
  end

  def stats_for_graph(total_sum, dash_board)
    dash_board.each do |entry|
      entry[0] = Date::DAYNAMES[entry[0].wday]
      total_sum += entry[1]
    end
    dash_board = dash_board.to_h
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
