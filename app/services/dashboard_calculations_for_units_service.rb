class DashboardCalculationsForUnitsService

  def initialize(user_id = nil, date = nil)
    @users = user_id.nil? ? User.all.uniq : User.where(id: user_id)
    @date = date.nil? ? Date.current : date
  end

  def stats_for_dashboard
      @users.each do |user|
      dashboard = Dashboard.where(dashboard_date: @date, user_id: user.id).first_or_create!
      arriving_units_and_shipment(user, dashboard)
      received_units_and_shipment(user, dashboard)
      shipped_units_and_shipments(user, dashboard)
      in_progress_units_and_shipment(user, dashboard)
    end
  end
  def arriving_units_and_shipment(user, dashboard)
    arrived_pending_po_index_ids = PendingPoIndexArrived.where.not(pending_po_index_id: nil).where( "Date(received_at) = ? and user_id = ?", Date.today, user.id).pluck(:pending_po_index_id)
    pending_po_indices = PendingPoIndex.where(id: arrived_pending_po_index_ids)
    arrived_units = 0
    arrived_shipment = 0
    pending_po_indices.each do |pending_po_index|
      arrived_units += pending_po_index.checked_in_units
      arrived_shipment = arrived_shipment + 1
    end
    dashboard.update(arriving_unit: arrived_units, arriving_shipment: arrived_shipment)
  end

  def received_units_and_shipment(user, dashboard)
    recieved_units = 0
    recieved_shipments = 0
    pending_po_indicies = user.pending_po_indices.where("Date(received_at) = ?", Date.today)
    pending_po_indicies.each do |pending_po_index|
      pending_po_index.pending_pos.each do |penidng_po|
        penidng_po.outbound_shipments.each do |work_order|
          recieved_units += (work_order.loose_box ? work_order.working_quantity : work_order.box_qty * work_order.case_qty) * work_order.ppo_bundle_quantity
        end
        recieved_shipments = recieved_shipments + 1
      end
    end
    dashboard.update(recieved_unit: recieved_units, recieved_shipment: recieved_shipments)
  end

  def shipped_units_and_shipments(user, dashboard)
    shipped_units = 0
    shipped_shipments = 0
    inbound_shipments = user.inbound_shipments.where("Date(shipped_at) = ?", Date.today)
    inbound_shipments.each do |shipment|
      shipment.inbound_shipment_items.each do |shipment_item|
        if shipment_item.outbound_shipments.present?
          shipped_units += shipment_item.quantity_shipped  * shipment.outbound_shipments.last.ppo_bundle_quantity
        end
      end
      shipped_shipments = shipped_shipments + 1
    end
    dashboard.update(shipped_unit: shipped_units, shipped_shipment: shipped_shipments)
  end

  def in_progress_units_and_shipment(user, dashboard)
    inbound_shipments = user.warehouse_worker? ? user.warehouse_manager.inbound_shipments.where("Date(shipped_at) = ?", Date.today) : (user.admin? ? InboundShipment.where("Date(shipped_at) = ?", Date.today) : user.inbound_shipments.where("Date(shipped_at) = ?", Date.today))
    in_progress_units = 0
    in_progress_shipments = 0
    inbound_shipments.each do |shipment|
      next if ["CLOSED", "DELETED", "RECEIVING", "CHECKED_IN", "SHIPPED", "DELIVERED", "IN_TRANSIT", "CANCELLED", nil].include? shipment.shipment_status
      shipment.outbound_shipments.each do |work_order|
        in_progress_units += (work_order.loose_box ? work_order.working_quantity : work_order.box_qty * work_order.case_qty) * work_order.ppo_bundle_quantity
      end
      in_progress_shipments += 1
    end
    dashboard.update(in_progress_unit: in_progress_units, in_progress_shipment: in_progress_shipments)
  end
end