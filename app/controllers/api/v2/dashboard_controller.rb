class Api::V2::DashboardController < ActionController::API
  before_action :authenticate_user!

  def load_dashboard
    response = {success: true, dashboard: Dashboard.find_by(dashboard_date: Date.current, user_id: current_user.id).as_json}
    render json: response
  end

  def arrived_shipments_units_graph
    dashboard = stats_for_graph
    dashboard = dashboard.sort_by(&:dashboard_date)
    response = {success: true, arrived_units_graph: dashboard.select(:dashboard_date, :arriving_unit).as_json({response_for_graphs: true}), total_arrived_units: dashboard.sum(:arriving_unit)}
    render json: response
  end

  def shipped_shipments_units_graph
    dashboard = stats_for_graph
    dashboard = dashboard.sort_by(&:dashboard_date)
    response = {success: true, arrived_units_graph: dashboard.select(:dashboard_date, :recieved_unit).as_json({response_for_graphs: true}), total_arrived_units: dashboard.sum(:recieved_unit)}
    render json: response
  end

  def stats_for_graph
    start_date = Date.today.to_date - 6
    end_date = Date.today.to_date
    week = (start_date..end_date).select{|x| x.to_date}
    current_user.dashboards.where(dashboard_date: week)
  end

  def summary_for_panel
    four_panel_summary = current_user.dashboards.where(dashboard_date: Date.today).select(:arriving_shipment, :arriving_unit, :recieved_shipment, :recieved_unit, :shipped_shipment, :shipped_unit, :in_progress_shipment, :in_progress_unit)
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
