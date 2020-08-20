# == Schema Information
#
# Table name: work_order_details
#
#  id                      :integer          not null, primary key
#  received_quantity       :integer          default(0)
#  in_shipment_quantity    :integer          default(0)
#  created_at              :datetime         not null
#  updated_at              :datetime         not null
#  original_work_order_ref :integer
#

class WorkOrderDetail < ApplicationRecord
  has_many :outbound_shipment

  after_update :remove_empty_work_order

  def as_json(option={})
    {
      id: id,
      total_received_quantity: received_quantity,
      total_in_shipment_quantity: in_shipment_quantity
    }
  end

  def remove_empty_work_order
    if (received_quantity - in_shipment_quantity) <= 0
      original_work_order = OutboundShipment.find_by_id(original_work_order_ref)
      if original_work_order.present?
        original_work_order.inbound_shipplan_items.delete_all
        original_work_order.destroy
      end
    end
  end
end
