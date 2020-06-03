# == Schema Information
#
# Table name: images
#
#  id                   :integer          not null, primary key
#  name                 :string(255)
#  url                  :text(65535)
#  outbound_shipment_id :integer
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#
# Indexes
#
#  index_images_on_outbound_shipment_id  (outbound_shipment_id)
#

class Image < ApplicationRecord
  belongs_to :work_order, class_name: 'OutboundShipment'

  validates :url, :outbound_shipment_id, presence: true
end
