# frozen_string_literal: true

# Constroller to return data of dashboards
class Api::V2::DashboardController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def load_dashboard
    dashboard = Dashboard.find_by(dashboard_date: Date.current, user_id: current_user.id)
    response = if dashboard.nil?
                 { success: true, dashboard: dashboard }
               else
                 { success: false, error_message: 'Dashboard will be updated in a few minutes.', status: 422 }
               end
    render json: response
  end

  def arrived_shipments_units_graph
    dashboard = stats_for_graph
    response = {
      success: true, total_arrived_units: dashboard.sum(&:arriving_unit),
      arrived_units_graph: dashboard.select(:dashboard_date, :arriving_unit).sort_by(&:dashboard_date)
                                    .as_json({ response_for_graphs: true })
    }
    render json: response
  end

  def shipped_shipments_units_graph
    dashboard = stats_for_graph
    response = {
      success: true,
      shipped_units_graph: dashboard.select(:dashboard_date, :shipped_unit).sort_by(&:dashboard_date)
                                    .as_json({ response_for_graphs: true }),
      total_shipped_units: dashboard.sum(:shipped_unit)
    }
    render json: response
  end

  def stats_for_graph
    start_date = Date.today.to_date - 6
    end_date = Date.today.to_date
    week = (start_date..end_date).select(&:to_date)
    current_user.dashboards.where(dashboard_date: week)
  end

  def summary_for_panel
    four_panel_summary = current_user.dashboards.where(dashboard_date: Date.today).select(
      :arriving_shipment, :arriving_unit,
      :recieved_shipment, :recieved_unit,
      :shipped_shipment, :shipped_unit,
      :in_progress_shipment, :in_progress_unit,
      :updated_at
    )
    response = { success: true, four_panels_summary: four_panel_summary }
    render json: response
  end

  def units_of_status(pos_by_status, status)
    pos = pos_by_status.select { |stat| stat.pending_status == status }
    return 0 if pos.nil?

    pos.sum(&:checked_in_units)
  end

  def dashboard_summary_for_current_user
    pending_po_indices = PendingPoIndex.joins(:vendor).where(vendors: { user_id: user_ids })
    pos_by_pending_status = pending_po_indices.includes(:pending_pos).group(:pending_status)
    ordered_units = units_of_status(pos_by_pending_status, 'Order Pending Shipment with Vendor')
    paid_ordered_units = units_of_status(pos_by_pending_status, 'Order Paid (Waiting on shipment/invoice)')
    to_3pl_units = units_of_status(pos_by_pending_status, 'Order Shipped by Vendor(Invoice Retrieved)')
    at_3pl_arrived = pending_po_indices.sum(&:checked_in_units) - pending_po_indices.sum(&:received_units)
    at_transit_to_3pl = current_user.dashboards.last.in_progress_unit
    at_3pl_shipped = OutboundShipment.with_shipment.where(inbound_shipments: { user_id: user_ids })
                                     .sum(&:workable_quantity_in_units)
    render json: { success: true, summary_for_dashboard:
      { in_progress: ordered_units + paid_ordered_units, in_transit: to_3pl_units,
        at_warehouse: at_3pl_arrived, at_transit: at_transit_to_3pl, completed: at_3pl_shipped } }
  end

  private

  def user_ids
    return current_user.workers.ids << current_user.id if current_user.role == 3

    return current_user.affiliates.ids << current_user.id if current_user.is_affiliate_manager

    current_user.id
  end
end
