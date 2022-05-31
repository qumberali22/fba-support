# frozen_string_literal: true

# Constroller to return data of dashboards
class Api::V2::DashboardController < ActionController::API
  include ::UsersHelper
  before_action :authenticate_user!
  before_action :users_for_dashboard
  before_action :dashboards_according_to_date_and_users, only: %i[summary_for_dashboard panels_and_graphs_of_dashboard]

  def users_dropdown_lists_for_dashbaord
    response = { success: true, users: @users }
    render json: response
  end

  def warehouses_dropdown_lists_for_dashbaord
    users = params['user_id'].present? ? params['user_id'] : @users.map { |ids| ids[:id] }
    warehouses_ids = Dashboard.where(user_id: users).pluck(:warehouse_id)
    warehouses = Address.where(id: warehouses_ids).select(:id, :title)
    response = { success: true, warehouses: warehouses }
    render json: response
  end

  def users_for_dashboard
    @users = if current_user.admin? && current_user.is_owner?
               users_hash(User.all.uniq)
             elsif current_user.is_affiliate_manager?
               users_hash(current_user.affiliates.uniq)
             else
               users_hash([current_user])
             end
    @warehouse_id = current_user.is_owner_warehouse.id if current_user.role_id == 3
  end

  def dashboards_according_to_date_and_users
    start_date = params['start_date'].present? ? params['start_date'].to_date : Date.today
    end_date = params['end_date'].present? ? params['end_date'].to_date : Date.today
    dates = (start_date..end_date).select(&:to_date)
    users = params['user_id'].present? ? params['user_id'] : @users.map { |ids| ids[:id] }
    @dashboard = Dashboard.where(dashboard_date: dates, user_id: users)
    @dashboard = @dashboard.where(dashboard_date: dates, warehouse_id: params['warehouse_id']) if params['warehouse_id'].present?
    @dashboard = Dashboard.where(dashboard_date: dates, warehouse_id: @warehouse_id) if params['warehouse_id'].nil? && params['user_id'].nil? && current_user.role_id == 3
    @graph = []
    dates.each do |date|
      if @dashboard.where(dashboard_date: date).present?
        @graph << {
          arriving_unit: @dashboard.where(dashboard_date: date).sum(:arriving_unit),
          recieved_unit: @dashboard.where(dashboard_date: date).sum(:recieved_unit),
          shipped_unit: @dashboard.where(dashboard_date: date).sum(:shipped_unit),
          dashboard_date: date
        }
      else
        @graph << {
          arriving_unit: 0.0,
          recieved_unit: 0.0,
          shipped_unit: 0.0,
          dashboard_date: date
        }
      end
    end
  end

  def summary_for_dashboard
    dashboard_summary = {
      summary: {
        at_vendor: {
          at_vendor: @dashboard.sum(:at_vendor),
          at_vendor_cost: @dashboard.sum(:at_vendor_cost).round(2)
        },
        in_transit_to_3pl: {
          in_transit_to_3pl: @dashboard.sum(:in_transit_to_3pl),
          in_transit_to_3pl_cost: @dashboard.sum(:in_transit_to_3pl_cost).round(2)
        },
        at_3pl_arrived: {
          at_3pl_arrived: @dashboard.sum(:at_3pl_arrived),
          at_3pl_arrived_cost: @dashboard.sum(:at_3pl_arrived_cost).round(2)
        },
        at_3pl_working: {
          at_3pl_working: @dashboard.sum(:at_3pl_working),
          at_3pl_working_cost: @dashboard.sum(:at_3pl_working_cost).round(2)
        },
        shipped_summary: {
          shipped_summary: @dashboard.sum(:shipped_summary),
          shipped_summary_cost: @dashboard.sum(:shipped_summary_cost).round(2)
        }
      }
    }
    response = { success: true, dashboard_summary: dashboard_summary }
    render json: response
  end

  def panels_and_graphs_of_dashboard
    dashboard_panels_and_graphs = {
      four_panels: {
        arrived_panel: {
          arriving_shipment: @dashboard.sum(:arriving_shipment),
          arriving_unit: @dashboard.sum(:arriving_unit),
          arriving_cost: @dashboard.sum(:arriving_cost).round(2)
        },
        received_panel: {
          recieved_shipment: @dashboard.sum(:recieved_shipment),
          recieved_unit: @dashboard.sum(:recieved_unit),
          received_cost: @dashboard.sum(:received_cost).round(2)
        },
        in_progress_panel: {
          in_progress_shipment: @dashboard.sum(:in_progress_shipment),
          in_progress_unit: @dashboard.sum(:in_progress_unit),
          in_progress_cost: @dashboard.sum(:in_progress_cost).round(2)
        },
        shipped_panel: {
          shipped_shipment: @dashboard.sum(:shipped_shipment),
          shipped_unit: @dashboard.sum(:shipped_unit),
          shipped_cost: @dashboard.sum(:shipped_cost).round(2)
        }
      },
      graph_data: {
        success: true,
        arrived_units_graph: @graph.map { |row| { arriving_unit: row[:arriving_unit], dashboard_date: row[:dashboard_date] } },
        recieved_units_graph: @graph.map { |row| { recieved_unit: row[:recieved_unit], dashboard_date: row[:dashboard_date] } },
        shipped_units_graph: @graph.map { |row| { shipped_unit: row[:shipped_unit], dashboard_date: row[:dashboard_date] } },
        total_arrived_units: @dashboard.sum(:arriving_unit),
        total_recieved_units: @dashboard.sum(:recieved_unit),
        total_shipped_units: @dashboard.sum(:shipped_unit)
      }
    }
    response = { success: true, complete_data_of_dashboard: dashboard_panels_and_graphs }
    render json: response
  end
end
