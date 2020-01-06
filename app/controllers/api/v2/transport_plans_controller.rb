class Api::V2::TransportPlansController < ActionController::API
  before_action :authenticate_user!

  def index
    @inbound_shipments = InboundShipment.all
    if current_user.admin?
      @selected_user = User.find_by(id: params[:user_id])
      @inbound_shipments = @selected_user.present? ? @selected_user.inbound_shipments.all :  @inbound_shipments
    else
      @inbound_shipments = current_user.inbound_shipments.all
    end
    @inbound_shipments = params[:shipment_status].nil? ? @inbound_shipments.working : (@inbound_shipments.by_status params[:shipment_status])
    render json: {
      inbound_shipments: @inbound_shipments.page(params[:page]).per(params[:per]),
      total: @inbound_shipments.count
    }
  end

  def shipment_statuses
    render json: {
      statuses: InboundShipment::SHIPMENT_STATUSES
    }
  end

  def users
    @users = current_user.admin? ? User.all : []
    render json: {
      users: @users
    }
  end
end
