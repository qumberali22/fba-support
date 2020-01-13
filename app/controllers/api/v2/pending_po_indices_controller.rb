class Api::V2::PendingPoIndicesController < ActionController::API
  def index
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = FiltersService.generate_query(params[:filters_hash], "pending_po_indices")
    pending_po_indices = PendingPoIndex.where(query).joins(:pending_pos)

    total_records = pending_po_indices.count
    render json: { pending_po_indices: pending_po_indices, total_records: total_records }, status: 200
  end
end