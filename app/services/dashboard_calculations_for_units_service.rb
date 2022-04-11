# frozen_string_literal: true

# Service to calculate daily stats of all users
class DashboardCalculationsForUnitsService
  def initialize(user_id = nil, date = nil)
    @users = user_id.nil? ? User.where.not(role_id: 5).uniq : User.where(id: user_id)
    @date = date.nil? ? Date.today : date
  end

  def stats_for_dashboard
    @users.each do |user|
      dashboard = Dashboard.where(dashboard_date: @date, user_id: user.id).first_or_create!
      arriving_units_and_shipment(user, dashboard)
      received_units_and_shipment(user, dashboard)
      shipped_units_and_shipment(user, dashboard)
      in_progress_units_and_shipment(user, dashboard)
    end
    calulate_units_and_shipments_for_affiliates
  end

  def calculate_arrived_shipment_unit(pending_po_indices)
    checked_in_units = 0
    arriving_shipments = 0
    pending_po_indices.each do |pending_po_index|
      checked_in_units += pending_po_index.checked_in_units
      arriving_shipments += 1
    end
    { arriving_shipment: arriving_shipments, arriving_unit: checked_in_units }
  end

  def arriving_units_and_shipment(user, dashboard)
    pending_po_indices = PendingPoIndex.where('Date(received_at) = ?', @date).joins(:vendor)
                                       .where(vendors: { user_id: user.id }).uniq
    dashboard.update(calculate_arrived_shipment_unit(pending_po_indices))
    return unless user.role_id == 3 && user.is_owner_warehouse

    pending_po_indices =
      PendingPoIndex.where('Date(received_at) = ?', @date).where(company_address_id: user.is_owner_warehouse.id)
                    .joins(:vendor).where.not(vendors: { user_id: user.id }).uniq
    arrived_params = calculate_arrived_shipment_unit(pending_po_indices)
    arrived_params.each { |param| arrived_params[param[0]] += dashboard[param[0]] }
    dashboard.update(arrived_params)
  end

  def calculate_recieved_shipment_unit(outbound_shipments)
    recieved_units = 0
    shipment_ids = []
    outbound_shipments.each do |outbound_shipment|
      recieved_units += outbound_shipment.received_quantity_in_units
      shipment_ids << outbound_shipment.shipment_id
    end
    recieved_shipments = shipment_ids.select(&:present?).count
    { recieved_shipment: recieved_shipments, recieved_unit: recieved_units }
  end

  def received_units_and_shipment(user, dashboard)
    outbound_shipments =
      OutboundShipment.where('Date(outbound_shipments.created_at) = ?', @date)
                      .joins(workable_pending_po: { pending_po_index: :vendor }).where(vendors: { user_id: user.id })
    dashboard.update(calculate_recieved_shipment_unit(outbound_shipments.uniq))
    return unless user.role_id == 3 && user.is_owner_warehouse

    outbound_shipments = OutboundShipment.where('Date(outbound_shipments.created_at) = ?', @date).where(receiver_id: user.workers.ids << user.id).joins(workable_pending_po: { pending_po_index: :vendor } ).where.not(vendors: { user_id: user.id }).distinct
    recieved_params = calculate_recieved_shipment_unit(outbound_shipments)
    recieved_params.each { |param| recieved_params[param[0]] += dashboard[param[0]] }
    dashboard.update(recieved_params)
  end

  def calculate_shipped_shipment_unit(inbound_shipments)
    shipped_units = 0
    shipped_shipments = 0
    inbound_shipments.each do |shipment|
      next if shipment.shipment_locations.count.positive?

      shipped_units += shipment.outbound_shipments.sum(&:received_quantity_in_units)
      shipped_shipments += 1
    end
    { shipped_shipment: shipped_shipments, shipped_unit: shipped_units }
  end

  def shipped_units_and_shipment(user, dashboard)
    inbound_shipments = user.inbound_shipments.where('Date(shipped_at) = ?', @date).joins(:outbound_shipments).uniq
    dashboard.update(calculate_shipped_shipment_unit(inbound_shipments))
    return unless user.role_id == 3 && user.is_owner_warehouse

    inbound_shipments = InboundShipment.where('Date(shipped_at) = ?', @date).where.not(user_id: user.id)
                                       .where(generated_by_id: user.workers.ids << user.id).joins(:outbound_shipments)
    shipped_params = calculate_shipped_shipment_unit(inbound_shipments.uniq)
    shipped_params.each { |param| shipped_params[param[0]] += dashboard[param[0]] }
    dashboard.update(shipped_params)
  end

  def calculate_inprogress_shipment_unit(outbound_shipments)
    in_progress_units = outbound_shipments.sum(&:received_quantity_in_units)
    in_progress_shipments = outbound_shipments.pluck(:shipment_id).uniq.select(&:present?).count
    { in_progress_shipment: in_progress_shipments.to_i, in_progress_unit: in_progress_units.to_i }
  end

  def in_progress_units_and_shipment(user, dashboard)
    outbound_shipments = OutboundShipment.with_working_shipments.where(inbound_shipments: { user_id: user.id }) +
                         OutboundShipment.where(shipment_id: nil).joins(workable_pending_po: { pending_po_index: :vendor }).where(vendors: { user_id: user.id })
    dashboard.update(calculate_inprogress_shipment_unit(outbound_shipments))
    return unless user.role_id == 3 && user.is_owner_warehouse

    outbound_shipments = OutboundShipment.with_working_shipments.where(receiver_id: user.workers.ids << user.id).where.not(inbound_shipments: { user_id: user.id }) +
                         OutboundShipment.where(shipment_id: nil, receiver_id: user.workers.ids << user.id).joins(workable_pending_po: { pending_po_index: :vendor }).where.not(vendors: { user_id: user.id })
    inprogress_params = calculate_inprogress_shipment_unit(outbound_shipments)
    inprogress_params.each { |param| inprogress_params[param[0]] += dashboard[param[0]] }
    dashboard.update(inprogress_params)
  end

  def calulate_units_and_shipments_for_affiliates
    affiliate_users = @users.where(is_affiliate_manager: true)
    affiliate_users.each do |affiliate_user|
      calculation_for_affiliates(affiliate_user)
    end
  end

  def calculation_for_affiliates(user)
    dashboard_params = { arriving_shipment: 0, arriving_unit: 0, recieved_shipment: 0, recieved_unit: 0,
                         shipped_shipment: 0, shipped_unit: 0, in_progress_shipment: 0, in_progress_unit: 0 }
    user_ids = user.affiliates.pluck(:id) - [user.id]
    affiliate_manager_dashboard = Dashboard.find_by(dashboard_date: @date, user_id: user.id)
    user_ids.each do |user_id|
      dashboard = Dashboard.find_by(dashboard_date: @date, user_id: user_id)
      next if dashboard.nil?

      dashboard_params.each { |param| dashboard_params[param[0]] += dashboard[param[0]] }
    end
    affiliate_manager_dashboard.update(dashboard_params)
  end
end
