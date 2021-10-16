# == Schema Information
#
# Table name: s_boxes
#
#  id                  :integer          not null, primary key
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#  inbound_shipment_id :integer
#

class SBox < ApplicationRecord
  has_many :box_items
  has_one  :package, dependent: :destroy
  belongs_to :inbound_shipment
  has_many :inbound_shipment_items, through: :box_items


  def sync_item_quantity(items)
    items.each do |item|
      box_item = box_items.where(inbound_shipment_item_id: item[:inbound_shipment_item_id]).first_or_create
      box_item.inbound_shipment_id = item[:inbound_shipment_id]
      box_item.quantity = box_item.quantity.to_i + item[:quantity].to_i
      if box_item.save
        shipment_item = box_item.inbound_shipment_item
        shipment_item.quantity_in_box += item[:quantity].to_i
        shipment_item.save
      end
    end
  end

  def sync_back_item_quantity
    box_items.each do |item|
      remove_item(item)
      item.destroy
    end
  end

  def remove_item(item)
    shipment_item = item.inbound_shipment_item
    shipment_item.quantity_in_box -= item.quantity
    shipment_item.save
  end

  def as_json(options={})
    super.except("created_at", "updated_at").tap do |hash|
      hash[:box_items] = box_items
      hash[:package] = package
    end
  end
end
