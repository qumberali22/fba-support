class WorkOrderStatsService

  def initialize(user = nil, start_date = Date.today, end_date = Date.today)
    @users = user.present? ? User.where(id: user.id) : User.joins(:work_orders).where(outbound_shipments: {created_at: (start_date.beginning_of_day)..(end_date.end_of_day)})
    @start_date = start_date
    @end_date = end_date
  end

  def send_emails
    @users.distinct.each do |user|

      UserMailer.daily_stats_for_user(user, @start_date, @end_date).deliver_now
      warehouse_wise_work_orders_csv = warehouse_work_orders_csv(@start_date, @end_date, user.id)
    end
  end

  def warehouse_work_orders_csv(start_date = Date.current, end_date = Date.current, uid)
    sql = 'INNER JOIN pending_pos ON pending_pos.id = outbound_shipments.workable_id INNER JOIN pending_po_indices ON pending_po_indices.id = pending_pos.pending_po_index_id'
    warehouse_ids = OutboundShipment.where('outbound_shipments.created_at > ? AND outbound_shipments.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(sql).group('pending_po_indices.company_address_id').distinct.pluck('pending_po_indices.company_address_id').reject(&:blank?)
    warehouse_wise_work_orders_csv = CSV.generate do |csv|
      csv << ["Quantity Received", "Pack Count/Bundle Quantity", "Cost", "Vendor", "Seller Sku", "PO CODE"]
      warehouse_ids.each do |warehouse_id|
        #address = Address.find_by(id: warehouse_id).warehouse_address
        #csv << ["#{address[:name]}- #{address[:address_line2]}, #{address[:address_line1]}, #{address[:state_or_province_code]} #{address[:postal_code]}, #{address[:country_code]}"]
        wos = OutboundShipment.where('outbound_shipments.created_at > ? AND outbound_shipments.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(sql).joins(vendoritem: :vendor).where('pending_po_indices.company_address_id = ?', warehouse_id).where('vendors.user_id = ?', uid)
        wos.each do |wo|
          csv << [wo.received_quantity,
                  wo.bundle_quantity, wo.cost, wo.vendor_name,
                  wo.sellersku, wo.po_code]
        end
      end
    end
    warehouse_wise_work_orders_csv
  end

end
