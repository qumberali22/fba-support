class DashboardCalculationsForUnitsService

  def initialize(user_id = nil, date = nil)
    @users = user_id.nil? ? User.all.uniq : User.where(id: user_id)
    @date = date.nil? ? Date.current : date
  end

  def stats_for_dashboard
      Dashboard.all.delete_all
      @users.each do |user|
      arriving_units_and_shipment(user)
      received_units_and_shipment(user)
      shipped_units_and_shipments(user)
      in_progress_units_and_shipment(user)
    end
  end
  
  def arriving_units_and_shipment(user)
    pending_po_indices = PendingPoIndex.where("Date(received_at) = ?", Date.today).joins(:vendor).where(vendors: {user_id: user.id})
    pending_po_indices.each do |pending_po_index|
      dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.id).first_or_create! if user.present?
      dashboard.update(arriving_shipment: dashboard.arriving_shipment + 1, arriving_unit: dashboard.arriving_unit + pending_po_index.checked_in_units) 
      if user.affiliate_manager_id.present?
        if user.id != user.affiliate_manager_id
          dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.affiliate_manager_id).first_or_create!
          dashboard.update(arriving_shipment: dashboard.arriving_shipment + 1, arriving_unit: dashboard.arriving_unit + pending_po_index.checked_in_units)
        end
      end
    end  
    if user.is_owner_warehouse
      pending_po_indices = PendingPoIndex.where("Date(received_at) = ?", Date.today).where(company_address_id: user.is_owner_warehouse.id)
      pending_po_indices.each do |pending_po_index|
        if user.id != pending_po_index.vendor.user.id && user.role_id == 3
          dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.id).first_or_create!
          dashboard.update(arriving_shipment: dashboard.arriving_shipment + 1, arriving_unit: dashboard.arriving_unit + pending_po_index.checked_in_units)
        end
      end
    end
  end

  def received_units_and_shipment(user)
    outbound_shipments = OutboundShipment.where("Date(outbound_shipments.created_at) = ?", Date.today).joins(workable_pending_po: {pending_po_index: :vendor} ).where(vendors: {user_id: user.id})
    outbound_shipments.each do |work_order|
      recieved_units = (work_order.loose_box ? work_order.working_quantity : work_order.box_qty * work_order.case_qty) * work_order.ppo_bundle_quantity
      dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.id).first_or_create! if user.present?
      dashboard.update(recieved_shipment: dashboard.recieved_shipment + 1, recieved_unit: dashboard.recieved_unit + recieved_units) 
      if user.affiliate_manager_id.present?
        if user.id != user.affiliate_manager_id
          dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.affiliate_manager_id).first_or_create!
          dashboard.update(recieved_shipment: dashboard.recieved_shipment + 1, recieved_unit: dashboard.recieved_unit + recieved_units)
        end
      end
    end
    if user.is_owner_warehouse
      outbound_shipments = OutboundShipment.where("Date(created_at) = ?", Date.today)
      outbound_shipments.each do |outbound_shipment|
        if user.role_id == 3 && outbound_shipment.workable.pending_po_index.vendor.user.id != outbound_shipment.receiver_id
          recieved_units = (outbound_shipment.loose_box ? outbound_shipment.working_quantity : outbound_shipment.box_qty * outbound_shipment.case_qty) * outbound_shipment.ppo_bundle_quantity
          dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.id).first_or_create!
          dashboard.update(recieved_shipment: dashboard.recieved_shipment + 1, recieved_unit: dashboard.recieved_unit + recieved_units)
        end
      end
    end
  end




  def shipped_units_and_shipments(user)
    inbound_shipments = user.inbound_shipments.where("Date(updated_at) = ?", Date.today)
    inbound_shipments.each do |shipment|
      next if shipment.shipment_locations.count > 0
      dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.id).first_or_create! if user.present?
      units = 0
        shipment.inbound_shipment_items.each do |shipment_item|
          units += shipment_item.quantity_shipped  * shipment.outbound_shipments.last.ppo_bundle_quantity
        end
        dashboard.update(shipped_shipment: dashboard.shipped_shipment + 1, shipped_unit: dashboard.shipped_unit + units)
        if user.affiliate_manager_id.present?
          if user.id != user.affiliate_manager_id
            dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.affiliate_manager_id).first_or_create!
            dashboard.update(shipped_shipment: dashboard.shipped_shipment + 1, shipped_unit: dashboard.shipped_unit + units)
          end
        end
    end
    if user.is_owner_warehouse
      inbound_shipments = InboundShipment.where("Date(updated_at) = ? and generated_by_id = ?", Date.today, user.id).where.not(user_id: user.id)
      inbound_shipments.each do |shipment|
        next if shipment.shipment_locations.count > 0
        if user.role_id == 3
          units = 0
          shipment.inbound_shipment_items.each do |shipment_item|
            units += shipment_item.quantity_shipped  * shipment.outbound_shipments.last.ppo_bundle_quantity
          end
          dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.id).first_or_create!
          dashboard.update(shipped_shipment: dashboard.shipped_shipment + 1, shipped_unit: dashboard.shipped_unit + units)
        end
      end
    end
  end

  def in_progress_units_and_shipment(user)
    inbound_shipments = user.inbound_shipments.where(shipment_status: "WORKING")
    inbound_shipments.each do |shipment|
      if shipment.inbound_shipment_items.present?
        units = 0
        shipment.inbound_shipment_items.where(updated_at: Date.today).each do |shipment_item|
          units += shipment_item.quantity_shipped  * shipment.outbound_shipments.last.ppo_bundle_quantity
          dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.id).first_or_create! if user.present?
          dashboard.update(in_progress_shipment: dashboard.in_progress_shipment + 1, in_progress_unit: dashboard.in_progress_unit + units)
          if user.affiliate_manager_id.present?
            if user.id != user.affiliate_manager_id
              dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.affiliate_manager_id).first_or_create!
              dashboard.update(in_progress_shipment: dashboard.in_progress_shipment + 1, in_progress_unit: dashboard.in_progress_unit + units)
            end
          end
        end
      end
    end
    if user.is_owner_warehouse
      inbound_shipments = InboundShipment.where("generated_by_id = ?", user.id).where.not(user_id: user.id)
      units = 0
      inbound_shipments.each do |shipment|
        if user.role_id == 3
          shipment.inbound_shipment_items.where("Date(updated_at) = ?", Date.today).each do |shipment_item|
            units = shipment_item.quantity_shipped  * shipment.outbound_shipments.last.ppo_bundle_quantity
            dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.id).first_or_create!
            dashboard.update(in_progress_shipment: dashboard.in_progress_shipment + 1, in_progress_unit: dashboard.in_progress_unit + units)
          end
        end
      end
    end
  end
end