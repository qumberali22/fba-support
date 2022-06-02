class Api::V2::PendingPoIndexArrivedsController < ActionController::API
  before_action :authenticate_user!

  def index
    pending_po_index_arriveds = if current_user.is_owner?
                                  PendingPoIndexArrived.all
                                elsif current_user.is_owner_warehouse
                                  PendingPoIndexArrived.joins(:pending_po_index)
                                                       .where(pending_po_indices: { company_address_id: current_user.is_owner_warehouse.id })
                                elsif current_user.warehouse_worker?
                                  PendingPoIndexArrived.where(user_id: current_user.warehouse_manager_id)
                                elsif current_user.is_affiliate_manager?
                                  affiliates_ids = current_user.affiliates.ids.push(current_user.id)
                                  PendingPoIndexArrived.where(user_id: affiliates_ids)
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