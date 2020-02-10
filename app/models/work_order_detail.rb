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

    def as_json(option={})
      {
        id: id,
        total_received_quantity: received_quantity,
        total_in_shipment_quantity: in_shipment_quantity
      }
    end
end
