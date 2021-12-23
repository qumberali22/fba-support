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

  def data_by_invoice_numbers(invoice_numbers)
    data_array = []
    pending_pos_records = []
    pending_pos = PendingPo.where(invoice_number: invoice_numbers)
    pending_pos.each { |pending_po| data_array << pending_po.invoice_numbers_data }
    grouped_data = data_array.group_by { |d| d.values_at("invoice #")}

    grouped_data.to_h.keys.each_with_index do |grouped_item, group_index|
      sub_item = grouped_data.to_h[grouped_item]
      pending_pos_records << {
        invoice_number: sub_item.first["invoice #"],
        total_order_quantity: sub_item.sum{|s| s["total_order_quantity"] },
        total_order_quantity_cost: sub_item.sum{|s| s["total_order_quantity_cost"] }.round(2),
        total_quantity_received_in_warehouse: sub_item.sum{|s| s["total_quantity_received_in_warehouse"] },
        total_quantity_received_in_warehouse_cost: sub_item.sum{|s| s["total_quantity_received_in_warehouse_cost"] }.round(2)
      }
    end
    pending_pos_records
  end
end
