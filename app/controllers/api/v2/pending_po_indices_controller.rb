class Api::V2::PendingPoIndicesController < ActionController::API
  def index
    # params[:filters_hash] = "{\"filters\":[{\"field\": \"keyword\",\"operator\": \"like\",\"value\": \"ily\"}, {\"field\": \"created_at\",\"operator\": \"=\",\"value\": \"1-31-2020\"}] }"
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = FiltersService.generate_query(params[:filters_hash], "pending_po_indices")
    pending_po_indices =  if current_user.admin?
                            PendingPoIndex.where(query).joins(vendor: :user)
                          else
                            current_user.pending_po_indices.where(query).joins(vendor: :user)
                          end

    total_records = pending_po_indices.count
    render json: {
      total_records: total_records,
      pending_po_indices: pending_po_indices.page(params[:page_num] || 1).per(params[:per_page] || 10)
                          .as_json(methods: [:order_qty, :order_e_cost, :confirmed_qty, :confiremd_e_cost, :received_quantity, :total_shipped_pack, :sku_count, :missing_quantity],
                          include: [{pending_pos: {include: :vendoritem}}, {vendor: {include: [:warehouse_vendor, user: {methods: :full_name}]}}])
    }
  end

  def vendors
    vendors = current_user.vendors
    render json: { vendors: vendors, total_records: vendors.count }, status: 200
  end

end
