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
  accepts_nested_attributes_for :box_items


  def as_json(options={})
    super.except("created_at", "updated_at").tap do |hash|
      hash[:box_items] = box_items
    end
  end
end
