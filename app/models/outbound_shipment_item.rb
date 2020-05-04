# == Schema Information
#
# Table name: outbound_shipment_items
#
#  id                       :integer          not null, primary key
#  outbound_shipment_id     :integer
#  inbound_shipment_item_id :integer
#  in_shipment_quantity     :integer
#  created_at               :datetime         not null
#  updated_at               :datetime         not null
#
# Indexes
#
#  index_outbound_shipment_items_on_inbound_shipment_item_id  (inbound_shipment_item_id)
#  index_outbound_shipment_items_on_outbound_shipment_id      (outbound_shipment_id)
#

class OutboundShipmentItem < ApplicationRecord
  belongs_to :inbound_shipment_item
  belongs_to :outbound_shipment
end
