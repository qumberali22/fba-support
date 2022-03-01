class Api::V2::DashboardController < ActionController::API
  before_action :authenticate_user!

  def load_dashboard
    response = {success: true, dashboard: Dashboard.find_by(dashboard_date: Date.current, user_id: current_user.id).as_json}
    render json: response
  end

  def arrived_shipments_units_graph
    dash_board = Dashboard.where(user_id: current_user.id).last(7).pluck(:dashboard_date ,:recieved_unit)
    arrived_total_sum = 0
    stats_for_graph(arrived_total_sum,dash_board)
    response = {success: true, arrived_units_graph: dash_board}
    render json: response
  end

  def shipped_shipments_units_graph
    dash_board = Dashboard.where(user_id: current_user.id).last(7).pluck(:dashboard_date ,:shipped_unit)
    shipped_total_sum = 0
    stats_for_graph(shipped_total_sum,dash_board)
    response = {success: true, shipped_units_graph: dash_board}
    render json: response
  end

  def stats_for_graph(total_sum, dash_board)
    dash_board.each do |entry|
      entry[0] = Date::DAYNAMES[entry[0].wday]
      total_sum += entry[1]
    end
    dash_board = dash_board.to_h
  end

  def summary_for_panel
    four_panel_summary = Dashboard.where(user_id: current_user.id).select(:arriving_shipment, :arriving_unit, :recieved_shipment, :recieved_unit, :shipped_shipment, :shipped_unit, :in_progress_shipment, :in_progress_unit)
    response = {success: true, four_panels_summary: four_panel_summary}
    render json: response
  end

  def dashboard_summary_for_current_user
      dash_board_summary = PoStat.where(user_id: current_user.id).select(:id ,:order_quantity, :warehouse_pending_quantity, :warehouse_received_quantity, :shipped_to_amz_quantity, :amz_received_quantity)
      response = {success: true, summary_for_dashboard: dash_board_summary}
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
