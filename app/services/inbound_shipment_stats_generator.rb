# frozen_string_literal: true

class InboundShipmentStatsGenerator < ApplicationService
  attr_accessor :user

  WORKING_SHIPMENT_STATUSES = InboundShipment::WORKING_SHIPMENT_STATUSES.map { |s| "'#{s}'" }.join(', ').freeze
  INBOUND_SHIPMENTS_STATS_SQL = <<-SQL.squish
    COUNT(*) AS count_all,
    SUM(IF(inbound_shipments.shipment_status IN (#{WORKING_SHIPMENT_STATUSES}), 1, 0)) AS working_shipments_count,
    SUM(IF(inbound_shipments.invoice_status = true, 1, 0)) AS invoiced_shipments_count,
    SUM(IF(inbound_shipments.shipment_status = 'IN_TRANSIT', 1, 0)) AS in_transit_shipments_count,
    SUM(IF(inbound_shipments.shipment_status = 'SHIPPED', 1, 0)) AS shipped_shipments_count,
    SUM(IF(inbound_shipments.shipment_status = 'DELIVERED', 1, 0)) AS delivered_shipments_count
  SQL

  def initialize(user:)
    @user = user
  end

  def call
    return unless user

    stats
  end

  private

  def stats
    aggregate_data_hash(user.inbound_shipments.select(INBOUND_SHIPMENTS_STATS_SQL).first)
  end

  def aggregate_data_hash(inbound_shipments_stats)
    {
      inbound_shipments_count: inbound_shipments_stats&.count_all.to_i,
      working_shipments_count: inbound_shipments_stats&.working_shipments_count.to_i,
      invoiced_shipments_count: inbound_shipments_stats&.invoiced_shipments_count.to_i,
      in_transit_shipments_count: inbound_shipments_stats&.in_transit_shipments_count.to_i,
      shipped_shipments_count: inbound_shipments_stats&.shipped_shipments_count.to_i,
      delivered_shipments_count: inbound_shipments_stats&.delivered_shipments_count.to_i
    }
  end
end
