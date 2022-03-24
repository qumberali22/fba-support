class DashboardCalculationsForUnitsService

  def initialize(user_id = nil, date = nil)
    @users = user_id.nil? ? User.all.uniq : User.where(id: user_id)
    @date = date.nil? ? Date.current : date
  end

  def stats_for_dashboard
      @users.each do |user|
      dashboard = Dashboard.where(dashboard_date: @date, user_id: user.id).first_or_create!
      dashboard.update(arriving_shipment: 0, arriving_unit: 0, recieved_shipment: 0, recieved_unit: 0, shipped_shipment: 0, shipped_unit: 0, in_progress_shipment: 0, in_progress_unit: 0)
      arriving_units_and_shipment(user, dashboard)
      received_units_and_shipment(user, dashboard)
      shipped_units_and_shipments(user, dashboard)
      in_progress_units_and_shipment(user, dashboard)
    end
    calulate_units_and_shipments_for_affiliates
  end
  
  def arriving_units_and_shipment(user, dashboard)
    arrived_pending_po_index_ids = PendingPoIndexArrived.where.not(pending_po_index_id: nil).where( "Date(received_at) = ?", Date.today).where(user_id: user.id).pluck(:pending_po_index_id)
    pending_po_indices = PendingPoIndex.where(id: arrived_pending_po_index_ids)
    arrived_units = 0
    arrived_shipment = 0
    public_warehouse_user_ids = Array.new
    if pending_po_indices.present?
      pending_po_indices.each do |pending_po_index|
        if pending_po_index.present?
          public_warehouse_user_ids << pending_po_index.vendor.user.id
        end
        arrived_units += pending_po_index.checked_in_units
        arrived_shipment = arrived_shipment + 1
      end
    end
    dashboard.update(arriving_unit: arrived_units, arriving_shipment: arrived_shipment)
    if user.affiliate_manager_id.present?
      if user.affiliate_manager_id != user.id
        dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user.affiliate_manager_id).first_or_create!
        dashboard.update(arriving_shipment: dashboard.arriving_shipment + arrived_shipment, arriving_unit: dashboard.arriving_unit + arrived_units)
      end
    end
    if user.is_owner_warehouse
      if public_warehouse_user_ids.count == 1
        if public_warehouse_user_ids != user.id
          dashboard = Dashboard.where(dashboard_date: Date.today, user_id: public_warehouse_user_ids).first_or_create!
          dashboard.update(arriving_shipment: dashboard.arriving_shipment + arrived_shipment, arriving_unit: dashboard.arriving_unit + arrived_units)
        end
      else
        public_warehouse_user_ids.uniq.each do |public_warehouse_user_id|
          if public_warehouse_user_id != user.id
            dashboard = Dashboard.where(dashboard_date: Date.today, user_id: public_warehouse_user_id).first_or_create!
            dashboard.update(arriving_shipment: dashboard.arriving_shipment + arrived_shipment, arriving_unit: dashboard.arriving_unit + arrived_units)
          end
        end
      end
    end
  end

  def received_units_and_shipment(user, dashboard)
    public_warehouse_user_ids = Array.new
    recieved_units = 0
    recieved_shipments = 0
    pending_po_indices = user.pending_po_indices.where("Date(received_at) = ?", Date.today)
    if pending_po_indices.present?
      pending_po_indices.each do |pending_po_index|
        if pending_po_index.present?
          public_warehouse_user_ids << pending_po_index.vendor.user.id
        end
        if pending_po_index.pending_pos.present?
          pending_po_index.pending_pos.each do |penidng_po|
            if penidng_po.outbound_shipments.present?
              penidng_po.outbound_shipments.each do |work_order|
                recieved_units += (work_order.loose_box ? work_order.working_quantity : work_order.box_qty * work_order.case_qty) * work_order.ppo_bundle_quantity
              end
            end
            recieved_shipments = recieved_shipments + 1
          end
        end
      end
    end
    dashboard.update(recieved_unit: recieved_units, recieved_shipment: recieved_shipments)
    if user.affiliate_manager_id.present?
      if user.affiliate_manager_id != user.id
        dashboard = Dashboard.where(dashboard_date: Date.today, user_id: user.affiliate_manager_id).first_or_create!
        dashboard.update(recieved_shipment: dashboard.recieved_shipment + recieved_shipments, recieved_unit: dashboard.recieved_unit + recieved_units)
      end
    end
    if user.is_owner_warehouse
      if public_warehouse_user_ids.count == 1
        if public_warehouse_user_ids != user.id
          dashboard = Dashboard.where(dashboard_date: Date.today, user_id: public_warehouse_user_ids).first_or_create!
          dashboard.update(recieved_shipment: dashboard.recieved_shipment + recieved_shipments, recieved_unit: dashboard.recieved_unit + recieved_units)
        end
      else
        public_warehouse_user_ids.uniq.each do |public_warehouse_user_id|
          if public_warehouse_user_id != user.id
            dashboard = Dashboard.where(dashboard_date: Date.today, user_id: public_warehouse_user_id).first_or_create!
            dashboard.update(recieved_shipment: dashboard.recieved_shipment + recieved_shipments, recieved_unit: dashboard.recieved_unit + recieved_units)
          end
        end
      end
    end
  end

  def shipped_units_and_shipments(user, dashboard)
    public_warehouse_user_ids = Array.new
    shipped_units = 0
    shipped_shipments = 0
    inbound_shipments = user.inbound_shipments.where("Date(shipped_at) = ? and shipment_status = ?", Date.today, "CLOSED")
    inbound_shipments.each do |shipment|
      if shipment.pending_po_index_id.present?
        public_warehouse_user_ids << PendingPoIndex.find_by(id: shipment.pending_po_index_id).vendor.user.id
      end
      if shipment.inbound_shipment_items.present?
        inbound_shipment_items = shipment.inbound_shipment_items.where(updated_at: Date.today)
        inbound_shipment_items.each do |shipment_item|
          if shipment_item.outbound_shipments.present?
            shipment_item.outbound_shipments.each do |work_order|
              shipped_units += (work_order.loose_box ? work_order.working_quantity : work_order.box_qty * work_order.case_qty) * work_order.ppo_bundle_quantity
            end
          end
        end
      end
      shipped_shipments = shipped_shipments + 1
    end
    dashboard.update(shipped_unit: shipped_units, shipped_shipment: shipped_shipments)
    if user.affiliate_manager_id.present?
      if user.affiliate_manager_id != user.id
        dashboard = Dashboard.where(dashboard_date: Date.today, user_id: user.affiliate_manager_id).first_or_create!
        dashboard.update(shipped_shipment: dashboard.shipped_shipment + shipped_shipments, shipped_unit: dashboard.shipped_unit + shipped_units)
      end
    end
    if user.is_owner_warehouse
      if public_warehouse_user_ids.count == 1
        if public_warehouse_user_ids != user.id
          dashboard = Dashboard.where(dashboard_date: Date.today, user_id: public_warehouse_user_ids).first_or_create!
          dashboard.update(shipped_shipment: dashboard.shipped_shipment + shipped_shipments, shipped_unit: dashboard.shipped_unit + shipped_units)
        end
      else
        public_warehouse_user_ids.uniq.each do |public_warehouse_user_id|
          if public_warehouse_user_id != user.id
            dashboard = Dashboard.where(dashboard_date: Date.today, user_id: public_warehouse_user_id).first_or_create!
            dashboard.update(shipped_shipment: dashboard.shipped_shipment + shipped_shipments, shipped_unit: dashboard.shipped_unit + shipped_units)
          end
        end
      end
    end
  end

  def in_progress_units_and_shipment(user, dashboard)
    public_warehouse_user_ids = Array.new
    inbound_shipments = user.inbound_shipments.where(shipment_status: "WORKING")
    in_progress_units = 0
    in_progress_shipments = 0
    inbound_shipments.each do |shipment|
      if shipment.pending_po_index_id.present?
        public_warehouse_user_ids << PendingPoIndex.find_by(id: shipment.pending_po_index_id).vendor.user.id
      end
      if shipment.inbound_shipment_items.present?
        inbound_shipment_items = shipment.inbound_shipment_items.where(updated_at: Date.today)
        inbound_shipment_items.each do |inbound_shipment_item|
          if inbound_shipment_item.outbound_shipments.present?
            inbound_shipment_item.outbound_shipments.each do |work_order|
              in_progress_units += (work_order.loose_box ? work_order.working_quantity : work_order.box_qty * work_order.case_qty) * work_order.ppo_bundle_quantity
            end
          end
        end
        in_progress_shipments += 1
      end
    end
    dashboard.update(in_progress_unit: in_progress_units, in_progress_shipment: in_progress_shipments)
    if user.affiliate_manager_id.present?
      if user.affiliate_manager_id != user.id
        dashboard = Dashboard.where(dashboard_date: Date.today, user_id: user.affiliate_manager_id).first_or_create!
        dashboard.update(in_progress_shipment: dashboard.in_progress_shipment + in_progress_shipments, in_progress_unit: dashboard.in_progress_unit + in_progress_units)
      end
    end
    if user.is_owner_warehouse
      if public_warehouse_user_ids.count == 1
        if public_warehouse_user_ids != user.id
          dashboard = Dashboard.where(dashboard_date: Date.today, user_id: public_warehouse_user_ids).first_or_create!
          dashboard.update(in_progress_shipment: dashboard.in_progress_shipment + in_progress_shipments, in_progress_unit: dashboard.in_progress_unit + in_progress_units)
        end
      else
        public_warehouse_user_ids.uniq.each do |public_warehouse_user_id|
          if public_warehouse_user_id != user.id
            dashboard = Dashboard.where(dashboard_date: Date.today, user_id: public_warehouse_user_id).first_or_create!
            dashboard.update(in_progress_shipment: dashboard.in_progress_shipment + in_progress_shipments, in_progress_unit: dashboard.in_progress_unit + in_progress_units)
          end
        end
      end
    end
  end

  def calulate_units_and_shipments_for_affiliates
    affiliate_users = @users.where(is_affiliate_manager: true)
    affiliate_users.each do |affiliate_user|
      calculation_for_affiliates(affiliate_users)
    end
  end

  def calculation_for_affiliates(user)
    arriving_shipments = 0, arriving_units = 0, recieved_shipments = 0, recieved_units = 0, shipped_shipments = 0, shipped_units = 0, in_progress_shipments = 0, in_progress_units = 0
      user_ids = user.affiliates.pluck(:id)
      user_ids << user.id
      affiliate_manager_dashboard = Dashboard.where(dashboard_date: Date.today, user_id: @user.id).first_or_create!
      affiliate_manager_dashboard.update(arriving_shipment: 0, arriving_unit: 0, recieved_shipment: 0, recieved_unit: 0, shipped_shipment: 0, shipped_unit: 0, in_progress_shipment: 0, in_progress_unit: 0)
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