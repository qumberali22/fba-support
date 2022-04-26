# frozen_string_literal: true

class Api::V2::ReportsController < ApplicationController
  before_action :authenticate_user!, except: [:financial_event_updation]
  before_action :authenticate_stats_api!, only: %i[sales_stats pending_pos_stats inbound_shipments_stats]

  def sales
    start_date = Date.strptime(params[:startDate], '%d/%m/%Y')
    end_date = Date.strptime(params[:endDate], '%d/%m/%Y')

    graph_data, combined_data = GraphDataService.generate(current_user, start_date, end_date)
    render json: {
      status: 200,
      range: {
        start_date: start_date,
        end_date: end_date
      },
      data: {
        graph_data: graph_data,
        combined_data: combined_data,
        skus_without_cost: current_user.seller_skus.valid.where(cost: [0.0, nil]).count
      }
    }
  rescue => e
    render json: { status: 404, error: "Unexpected Error, Please try again! #{e}" }
  end

  def sales_data
    start_date = Date.strptime(params[:start_date], '%d/%m/%Y')
    end_date = Date.strptime(params[:end_date], '%d/%m/%Y')
    financial_data = current_user.financials_data.where(FiltersService.purchase_date_query_string_for_financials(start_date, end_date))

    graph_data = GraphDataService.generate_repricer_graph(financial_data, start_date, end_date)
    render json: {
      success: true,
      graph_data: graph_data
    }, status: 200
  rescue => e
    render json: { success: false, error: "Unexpected Error, Please try again! #{e}" }, status: 422
  end

  def financial_event_updation
    ((render json: { success: false, message: 'Invalid Arguments!' }, status: 422);return) if params['order_id'].blank? || params['seller_sku'].blank?
    auth_token = request.headers['Authorization']
    begin
      email = JSON.parse(Base64.decode64(auth_token.split('.')[1]))['email']
      user = User.find_by(email: email)
      ((render json: { success: false, message: 'Unauthorized! Invalid Auth Token' }, status: 401);return) if user.nil?
      financial_event = FinancialEvent.where(user_id: user.id, amount_type: 'Principal', amazon_order_id: params['order_id'], seller_sku_id: SellerSku.find_by(sku: params['seller_sku']).id).first
      financial_event.update(financial_event_params) if financial_event.present?
      financial_event.update(reconcile_status: 'pending') if financial_event.present?
      response = { message: 'Updated Successfully!', success: true, status: 200 }
      response = { message: 'Financial Event not found', success: false, status: 422 } if financial_event.nil?
      render json: response
    rescue StandardError => e
      puts e
    end
  end

  def products
    start_date = Date.strptime(params[:startDate], '%d/%m/%Y') rescue Date.today - 1.month
    end_date = Date.strptime(params[:endDate], '%d/%m/%Y') rescue Date.today
    @inventories = current_user.seller_skus.valid.allowed_for_profit.joins(:financial_events).where(FiltersService.purchase_date_query_string_for_events(start_date, end_date)).distinct
    inventories_count = @inventories.count
    params[:sortOptions] = JSON.parse(params[:sortOptions]) if params[:sortOptions]
    unless params[:sortOptions].blank?
      @inventories = (@inventories.sort_by { |inventory| inventory.method(params[:sortOptions][:column_to_sort]).call(start_date, end_date).to_i }) if params[:sortOptions][:column_to_sort]
      @inventories.reverse! if params[:sortOptions][:order] == 'desc'
    end
    @inventories = Kaminari.paginate_array(@inventories).page(params[:page] || 1).per(params[:per] || 10) unless params[:without_pagination]

    render json: {
      products: @inventories.as_json(
        start_date: start_date, end_date: end_date,
        not_required_for_sales_report: true),
      total_records: inventories_count
    }
  end

  def sales_stats
    start_date = params[:start_date].to_date rescue Date.today - 1.month
    end_date   = params[:end_date].to_date rescue Date.today

    render json: {
      status: 200,
      data: FinancialStatsGenerator.call(user: @user, start_date: start_date, end_date: end_date)
    }
  end

  def pending_pos_stats
    render json: {
      status: 200,
      data: {
        total_pending_pos: @user.pending_pos.count,
        received_pending_pos: @user.pending_pos.joins(:outbound_shipments).count
      }
    }
  end

  def inbound_shipments_stats
    render json: {
      status: 200,
      data: InboundShipmentStatsGenerator.call(user: @user)
    }
  end

  private

  def financial_event_params
    params.permit(:amount, :packaging_fee, :shipping_fee)
  end

  def authenticate_stats_api!
    @user = User.find_by(id: params[:user_id])

    if @user.blank?
      render json: { status: 404, error: 'User not found' }
    elsif current_user.blank? || !(current_user.admin? || current_user.id == @user.affiliate_manager_id)
      render json: { status: 401, error: 'You are not authorized to perform this action' }
    end
  end
end
