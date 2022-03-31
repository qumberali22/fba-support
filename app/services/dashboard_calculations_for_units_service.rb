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
    calulate_units_and_shipments_for_affiliates
  end
  
  def arriving_units_and_shipment(user)
    checked_in_units = 0
    arriving_shipments = 0
    pending_po_indices = PendingPoIndex.where("Date(received_at) = ?", Date.today).joins(:vendor).where(vendors: {user_id: user.id})
    pending_po_indices.each do |pending_po_index|
      checked_in_units += pending_po_index.checked_in_units
      arriving_shipments += 1
    end
    dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.id).first_or_create!
    dashboard.update(arriving_shipment: arriving_shipments, arriving_unit: checked_in_units)  
    if user.role_id == 3
      checked_in_units = 0
      arriving_shipments = 0
      if user.is_owner_warehouse
        pending_po_indices = PendingPoIndex.where("Date(received_at) = ?", Date.today).where(company_address_id: user.is_owner_warehouse.id).joins(:vendor).where.not(vendors: {user_id: user.id})
        pending_po_indices.each do |pending_po_index|
          checked_in_units += pending_po_index.checked_in_units
          arriving_shipments += 1 
        end
        dashboard.update(arriving_shipment: dashboard.arriving_shipment + arriving_shipments, arriving_unit: dashboard.arriving_unit + checked_in_units)
      end
    end
  end

  def received_units_and_shipment(user)
    recieved_units = 0
    recieved_shipments = 0
    outbound_shipments = OutboundShipment.where("Date(outbound_shipments.created_at) = ?", Date.today).joins(workable_pending_po: {pending_po_index: :vendor} ).where(vendors: {user_id: user.id})
    outbound_shipments.each do |work_order|
      recieved_units += (work_order.loose_box ? work_order.working_quantity : work_order.box_qty * work_order.case_qty) * work_order.ppo_bundle_quantity 
      recieved_shipments += 1
    end
    dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.id).first_or_create!
    dashboard.update(recieved_shipment: recieved_shipments, recieved_unit: recieved_units)
    if user.role_id == 3
      recieved_units = 0
      recieved_shipments = 0
      if user.is_owner_warehouse
        outbound_shipments = OutboundShipment.where("Date(outbound_shipments.created_at) = ?", Date.today).where(receiver_id: user.workers.ids << user.id).joins(workable_pending_po: {pending_po_index: :vendor} ).where.not(vendors: {user_id: user.id})
        outbound_shipments.each do |outbound_shipment|
          recieved_units += (outbound_shipment.loose_box ? outbound_shipment.working_quantity : outbound_shipment.box_qty * outbound_shipment.case_qty) * outbound_shipment.ppo_bundle_quantity
          recieved_shipments += 1
        end
        dashboard.update(recieved_shipment: dashboard.recieved_shipment + recieved_shipments, recieved_unit: dashboard.recieved_unit + recieved_units)
      end
    end
  end




  def shipped_units_and_shipments(user)
    shipped_units = 0
    shipped_shipments = 0
    inbound_shipments = user.inbound_shipments.where("Date(updated_at) = ?", Date.today)
    inbound_shipments.each do |shipment|
        shipment.inbound_shipment_items.each do |shipment_item|
          shipped_units += (shipment_item.quantity_shipped  * (shipment.outbound_shipments.blank? ? 1 : shipment.outbound_shipments.last.ppo_bundle_quantity))
        end
        shipped_shipments += 1
    end
    dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.id).first_or_create!
    dashboard.update(shipped_shipment: shipped_shipments, shipped_unit: shipped_units)
    if user.role_id == 3
      shipped_units = 0
      shipped_shipments = 0
      if user.is_owner_warehouse
        inbound_shipments = InboundShipment.where("Date(updated_at) = ?", Date.today).where(generated_by_id: user.workers.ids << user.id).where.not(user_id: user.id)
        inbound_shipments.each do |shipment|
          next if shipment.shipment_locations.count > 0
          shipment.inbound_shipment_items.each do |shipment_item|
            shipped_units += (shipment_item.quantity_shipped  * (shipment.outbound_shipments.blank? ? 1 : shipment.outbound_shipments.last.ppo_bundle_quantity))
          end
          shipped_shipments += 1
        end
        dashboard.update(shipped_shipment: dashboard.shipped_shipment + shipped_shipments, shipped_unit: dashboard.shipped_unit + shipped_units)
      end
    end
  end

  def in_progress_units_and_shipment(user)
    in_progress_units = 0
    in_progress_shipments = 0
    inbound_shipments = user.inbound_shipments.where(shipment_status: "WORKING")
    inbound_shipments.each do |shipment|
        shipment.inbound_shipment_items.each do |shipment_item|
          in_progress_units += (shipment_item.quantity_shipped  * (shipment.outbound_shipments.blank? ? 1 : shipment.outbound_shipments.last.ppo_bundle_quantity))
        end
      in_progress_shipments += 1
    end
    dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.id).first_or_create!
    dashboard.update(in_progress_shipment: in_progress_shipments, in_progress_unit: in_progress_units)
    if user.role_id == 3
      in_progress_units = 0
      in_progress_shipments = 0
      if user.is_owner_warehouse
        inbound_shipments = InboundShipment.where("Date(updated_at) = ?", Date.today).where(generated_by_id: user.workers.ids << user.id, shipment_status: "WORKING").where.not(user_id: user.id)
        units = 0
        inbound_shipments.each do |shipment|
          shipment.inbound_shipment_items.each do |shipment_item|
            in_progress_units = (shipment_item.quantity_shipped  * (shipment.outbound_shipments.blank? ? 1 : shipment.outbound_shipments.last.ppo_bundle_quantity))
          end
          in_progress_shipments += 1
        end
        dashboard.update(in_progress_shipment: dashboard.in_progress_shipment + in_progress_shipments, in_progress_unit: dashboard.in_progress_unit + in_progress_units)
      end
    end
  end

  def calulate_units_and_shipments_for_affiliates
    affiliate_users = @users.where(is_affiliate_manager: true)
    affiliate_users.each do |affiliate_user|
      calculation_for_affiliates(affiliate_user)
    end
  end

  def calculation_for_affiliates(user)
    arriving_shipments = 0
    arriving_units = 0
    recieved_shipments = 0
    recieved_units = 0
    shipped_shipments = 0
    shipped_units = 0
    in_progress_shipments = 0
    in_progress_units = 0
    user_ids = user.affiliates.pluck(:id)
    user_ids - [user.id]
    affiliate_manager_dashboard = Dashboard.find_by(dashboard_date: Date.today, user_id: user.id)
    user_ids.each do |user_id|
      dashboard = Dashboard.find_by(dashboard_date: Date.today, user_id: user_id)
      arriving_shipments += dashboard.arriving_shipment
      arriving_units += dashboard.arriving_unit
      recieved_shipments += dashboard.recieved_shipment
      recieved_units += dashboard.recieved_unit
      shipped_shipments += dashboard.shipped_shipment
      shipped_units += dashboard.shipped_unit
      in_progress_shipments += dashboard.in_progress_shipment
      in_progress_units += dashboard.in_progress_unit
    end
    affiliate_manager_dashboard.update(arriving_shipment: arriving_shipments, arriving_unit: arriving_units, recieved_shipment: recieved_shipments, recieved_unit: recieved_units, shipped_shipment: shipped_shipments, shipped_unit: shipped_units, in_progress_shipment: in_progress_shipments, in_progress_unit: in_progress_units)
  end
end