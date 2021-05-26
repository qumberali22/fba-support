class Api::V2::PendingPoIndexArrivedsController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def index
    pending_po_index_arriveds = PendingPoIndexArrived.all

    render json: {
      success: true,
      total_records: pending_po_index_arriveds.count,
      pending_po_index_arriveds: pending_po_index_arriveds.page(params[:page] || 1).per(params[:per_page] || 10)
    }
  end

  def update
    @pending_po_index_arrived = PendingPoIndexArrived.find_by_id(params[:id])
    @pending_po_index_arrived.update(tracking_number: params[:tracking_number])
    render json: {success: true, message: "Tracking Number Update Successfully!"}
  end

end