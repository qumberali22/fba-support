# == Schema Information
#
# Table name: shipment_locations
#
#  id                  :integer          not null, primary key
#  name                :string(255)
#  location_number     :integer
#  inbound_shipment_id :integer
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#
# Indexes
#
#  index_shipment_locations_on_inbound_shipment_id  (inbound_shipment_id)
#

class ShipmentLocation < ApplicationRecord
  belongs_to :inbound_shipment

  def self.latest_available_location
    where(inbound_shipment_id: nil).order("location_number asc").first
  end
end
