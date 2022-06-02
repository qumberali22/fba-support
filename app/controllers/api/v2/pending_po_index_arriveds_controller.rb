class Api::V2::PendingPoIndexArrivedsController < ActionController::API
  before_action :authenticate_user!
  def index
    pending_po_index_arriveds = if current_user.all_data?
                                  PendingPoIndexArrived.all
                                else
                                  current_user.pending_po_index_arriveds
                                end
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || []

    filters.each do |filter|
      pending_po_index_arriveds = pending_po_index_arriveds.where(user_id: filter[:value]) if filter[:field] == "user_id" && filter[:value]
    end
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