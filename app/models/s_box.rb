# == Schema Information
#
# Table name: s_boxes
#
#  id         :integer          not null, primary key
#  created_at :datetime         not null
#  updated_at :datetime         not null
#

class SBox < ApplicationRecord
  has_many :box_items
  has_many :inbound_shipment_items, through: :box_items


  def sync_item_quantity(items)
    items.each do |item|
      box_item = box_items.where(inbound_shipment_item_id: item[:inbound_shipment_item_id], inbound_shipment_id: item[:inbound_shipment_id]).first_or_create
      box_item.quantity = box_item.quantity.to_i + item[:quantity]
      if box_item.save
        shipment_item = box_item.inbound_shipment_item
        shipment_item.quantity_in_box += item[:quantity]
        shipment_item.save
      end
    end
  end

  def as_json(options={})
    super.except("created_at", "updated_at").tap do |hash|
      hash[:box_items] = box_items
    end
  end
end
