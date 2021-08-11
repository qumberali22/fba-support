# == Schema Information
#
# Table name: inbound_shipplan_items
#
#  id                   :integer          not null, primary key
#  outbound_shipment_id :integer
#  inbound_shipplan_id  :integer
#  box_qty              :integer          default(0), not null
#  case_qty             :integer          default(0), not null
#  ship_qty             :integer          default(0), not null
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#  pending_po_id        :integer
#
# Indexes
#
#  index_inbound_shipplan_items_on_inbound_shipplan_id   (inbound_shipplan_id)
#  index_inbound_shipplan_items_on_outbound_shipment_id  (outbound_shipment_id)
#

class InboundShipplanItem < ApplicationRecord
    belongs_to :inbound_shipplan
    belongs_to :outbound_shipment
    belongs_to :pending_po

    def as_json(options={})
    {
      id: id,
      plan_id: inbound_shipplan.id,
      plan_shipment_id: inbound_shipplan.shipplan_id,
      ship_qty: ship_qty,
      case_qty: case_qty,
      destination_fulfillment_center_id: inbound_shipplan.destination_fulfillment_center_id
    }
    end
end
