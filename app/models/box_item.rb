# == Schema Information
#
# Table name: box_items
#
#  id                       :integer          not null, primary key
#  s_box_id                 :integer
#  inbound_shipment_item_id :integer
#  quantity                 :integer
#  inbound_shipment_id      :integer
#  created_at               :datetime         not null
#  updated_at               :datetime         not null
#
# Indexes
#
#  index_box_items_on_inbound_shipment_item_id  (inbound_shipment_item_id)
#  index_box_items_on_s_box_id                  (s_box_id)
#

class BoxItem < ApplicationRecord
  belongs_to :inbound_shipment_item
  belongs_to :s_box
  belongs_to :inbound_shipment

  def calculate_remaining_quantity
    inbound_shipment_item.quantity_shipped - inbound_shipment_item.quantity_in_box
  end

end
