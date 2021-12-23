module Api::V2::PendingPoIndicesHelper

  def pending_records(pending_po_indices)
    records = []
    pending_po_indices.each do |pending_po_index|
      pending_pos = pending_po_index.pending_pos.joins(vendoritem: :seller_sku)
      records << {
        id: pending_po_index.id,
        vendor_name: pending_po_index.vendor.name,
        po_code: pending_po_index.po_code || pending_po_index.po_name,
        created_at: pending_po_index.created_at,
        sku_count:  pending_pos.count(:vendoritem_id),
        order_qty: pending_pos.sum(:order_quantity),
        order_e_cost: pending_pos.sum(&:order_cost),
        pending_status: pending_po_index.pending_status,
        tracking_number: pending_po_index.tracking_number
      }
    end
    records
  end
end
