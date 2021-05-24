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

  def create
    @pending_po_index_arrived = PendingPoIndexArrived.new(user_updateparams)
    @pending_po_index_arrived.received_at = DateTime.now
    if @pending_po_index_arrived.save
      resonse = {
        success: true,
        message: "Arrived Successfully!"
      }
    else
      resonse = {
        success: false,
        message: @pending_po_index_arrived.errors.full_messages.join(", ")
      }
    end

    render json: resonse
  end

  private

  def pending_po_index_arrived_params
    params.require(:pending_po_index_arrived).permit(
      :tracking_number,
      :user_id,
      :pending_po_index_id,
      :vendor_address_id)
  end

end