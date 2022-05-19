# frozen_string_literal: true

# Service to calculate daily stats of all users
class DashboardCalculationsForUnitsService
  def initialize(user_id = nil, date = nil)
    @users = user_id.nil? ? User.where.not(role_id: 5).uniq : User.where(id: user_id)
    @date = date.nil? ? Date.today : date
  end

  def stats_for_dashboard
    @users.each do |user|
      arriving_units_and_shipment(user)
      received_units_and_shipment(user)
      shipped_units_and_shipment(user)
      in_progress_units_and_shipment(user)
      dashboard_summary_for_current_user(user)
    end
  end

  def calculate_arrived_shipment_unit(pending_po_indices, company_address_id)
    { arriving_shipment: pending_po_indices.count,
      arriving_unit: pending_po_indices.sum(&:checked_in_units),
      arriving_cost: pending_po_indices.sum(&:checked_in_units_cost).to_f, warehouse_id: company_address_id }
  end

  def arriving_units_and_shipment(user)
    pending_po_indices = PendingPoIndex.where('Date(received_at) = ?', @date).joins(:vendor)
                                       .where(vendors: { user_id: user.id }).uniq
    company_address_ids = pending_po_indices.group(:company_address_id).count.keys
    company_address_ids.each do |company_address_id|
      dashboard = Dashboard.find_by(dashboard_date: @date, user_id: user.id, warehouse_id: company_address_id)
      dashboard = Dashboard.create(dashboard_date: @date, user_id: user.id, warehouse_id: company_address_id) if dashboard.nil?
      dashboard.update(calculate_arrived_shipment_unit(pending_po_indices.select{|pending_po_index| pending_po_index.company_address_id == company_address_id}, company_address_id))
    end
  end

  def calculate_recieved_shipment_unit(outbound_shipments, company_address_id)
    { recieved_shipment: outbound_shipments.pluck(:shipment_id).uniq.select(&:present?).count,
      recieved_unit: outbound_shipments.sum(&:received_quantity_in_units),
      received_cost: outbound_shipments.sum(&:received_cost_in_units).to_f, warehouse_id: company_address_id }
  end

  def received_units_and_shipment(user)
    outbound_shipments = OutboundShipment.where('Date(outbound_shipments.created_at) = ?', @date)
                                         .joins(workable_pending_po: { pending_po_index: :vendor }).where(vendors: { user_id: user.id })
    outbound_shipments.group(:company_address_id).count.keys.each do |company_address_id|
      dashboard = Dashboard.find_by(dashboard_date: @date, user_id: user.id, warehouse_id: company_address_id)
      dashboard = Dashboard.create(dashboard_date: @date, user_id: user.id, warehouse_id: company_address_id) if dashboard.nil?
      dashboard.update(calculate_recieved_shipment_unit(outbound_shipments.where(pending_po_indices: { company_address_id: company_address_id }), company_address_id))
    end
  end

  def calculate_shipped_shipment_unit(inbound_shipments, company_address_id)
    units_and_cost_hash = inbound_shipments.map{ |inbound_shipment| { units: inbound_shipment.outbound_shipments.sum(&:received_quantity_in_units),
                                                                      cost: inbound_shipment.outbound_shipments.sum(&:received_cost_in_units) }}
    { shipped_shipment: inbound_shipments.count,
      shipped_unit: units_and_cost_hash.sum{|units| units[:units]},
      shipped_cost: units_and_cost_hash.sum{|units| units[:cost]}.to_f, warehouse_id: company_address_id }
  end

  def shipped_units_and_shipment(user)
    inbound_shipments = user.inbound_shipments.where('Date(shipped_at) = ?', @date).joins(outbound_shipments: { workable_pending_po: :pending_po_index }).uniq
    inbound_shipments.group(:company_address_id).count.keys.each do |company_address_id|
      dashboard = Dashboard.find_by(dashboard_date: @date, user_id: user.id, warehouse_id: company_address_id)
      dashboard = Dashboard.create(dashboard_date: @date, user_id: user.id, warehouse_id: company_address_id) if dashboard.nil?
      dashboard.update(calculate_shipped_shipment_unit(inbound_shipments.where(pending_po_indices: { company_address_id: company_address_id }), company_address_id))
    end
  end

  def calculate_inprogress_shipment_unit(outbound_shipments, company_address_id)
    { in_progress_shipment: outbound_shipments.pluck(:shipment_id).uniq.select(&:present?).count.to_i,
      in_progress_unit: outbound_shipments.sum(&:received_quantity_in_units).to_i,
      in_progress_cost: outbound_shipments.sum(&:received_cost_in_units).to_f, warehouse_id: company_address_id }
  end

  def in_progress_units_and_shipment(user)
    outbound_shipments_ids = OutboundShipment.with_working_shipments.where(inbound_shipments: { user_id: user.id })
                                             .joins(workable_pending_po: { pending_po_index: :vendor }).pluck(:id) +
                             OutboundShipment.where(shipment_id: nil).joins(workable_pending_po: { pending_po_index: :vendor })
                                             .where(vendors: { user_id: user.id }).pluck(:id)
    outbound_shipments = OutboundShipment.where(id: outbound_shipments_ids).joins(workable_pending_po: :pending_po_index)
    outbound_shipments.group(:company_address_id).count.keys.each do |company_address_id|
      dashboard = Dashboard.find_by(dashboard_date: @date, user_id: user.id, warehouse_id: company_address_id)
      dashboard = Dashboard.create(dashboard_date: @date, user_id: user.id, warehouse_id: company_address_id) if dashboard.nil?
      dashboard.update(calculate_inprogress_shipment_unit(outbound_shipments.where(pending_po_indices: { company_address_id: company_address_id }), company_address_id))
    end
  end

  def units_of_status(pos_by_status, status)
    pos = pos_by_status.select { |stat| stat.pending_status == status }
    return 0 if pos.nil?

    [pos.sum(&:checked_in_units), pos.sum(&:checked_in_units_cost).to_f]
  end

  def dashboard_summary_for_current_user(user)
    pending_po_indices = PendingPoIndex.joins(:vendor).where(vendors: { user_id: user.id }).includes(:pending_pos)
    pending_po_indices.group(:company_address_id).count.keys.each do |company_address_id|
      dashboard = Dashboard.find_by(dashboard_date: @date, user_id: user.id, warehouse_id: company_address_id)
      dashboard = Dashboard.create(dashboard_date: @date, user_id: user.id, warehouse_id: company_address_id) if dashboard.nil?
      pending_po_indices_with_company_address_id = pending_po_indices.where(company_address_id: company_address_id)
      ordered_units, ordered_costs = units_of_status(pending_po_indices_with_company_address_id, 'Order Pending Shipment with Vendor')
      paid_ordered_units, paid_ordered_cost = units_of_status(pending_po_indices_with_company_address_id, 'Order Paid (Waiting on shipment/invoice)')
      to_3pl_units, to_3pl_costs = units_of_status(pending_po_indices_with_company_address_id, 'Order Shipped by Vendor(Invoice Retrieved)')
      at_3pl_arrived = pending_po_indices_with_company_address_id.sum(&:checked_in_units) - pending_po_indices_with_company_address_id.sum(&:received_units)
      at_3pl_arrived_costs = pending_po_indices_with_company_address_id.sum(&:checked_in_units_cost).to_f - pending_po_indices_with_company_address_id.sum(&:received_units_cost)
      at_3pl_arrived_costs = 0 if at_3pl_arrived_costs.negative? && at_3pl_arrived.zero?
      at_transit_to_3pl = dashboard&.in_progress_unit || 0
      at_transit_to_3pl_costs = dashboard&.in_progress_cost || 0
      at_3pl_shipped = OutboundShipment.joins(workable_pending_po: :pending_po_index).with_shipment.where(inbound_shipments: { user_id: user.id })
                                       .where(pending_po_indices: { company_address_id: company_address_id }).sum(&:workable_quantity_in_units)
      at_3pl_shipped_costs = OutboundShipment.joins(workable_pending_po: :pending_po_index).with_shipment.where(inbound_shipments: { user_id: user.id })
                                             .where(pending_po_indices: { company_address_id: company_address_id }).sum(&:received_cost_in_units)

      dashboard.update(at_vendor: ordered_units + paid_ordered_units, in_transit_to_3pl: to_3pl_units,
                       at_3pl_arrived: at_3pl_arrived, at_3pl_working: at_transit_to_3pl, shipped_summary: at_3pl_shipped,
                       at_vendor_cost: ordered_costs + paid_ordered_cost, in_transit_to_3pl_cost: to_3pl_costs,
                       at_3pl_arrived_cost: at_3pl_arrived_costs, at_3pl_working_cost: at_transit_to_3pl_costs,
                       shipped_summary_cost: at_3pl_shipped_costs)
    end
  end
end
