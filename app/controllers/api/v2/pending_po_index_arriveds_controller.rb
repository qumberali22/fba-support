class Api::V2::PendingPoIndexArrivedsController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def index
    pending_po_index_arriveds = PendingPoIndexArrived.all
    render json: {
      success: true,
      pending_po_index_arriveds: pending_po_index_arriveds
    }
  end

end