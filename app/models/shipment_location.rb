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
#  user_id             :integer
#  assigned_by         :integer
#
# Indexes
#
#  index_shipment_locations_on_inbound_shipment_id  (inbound_shipment_id)
#  index_shipment_locations_on_user_id              (user_id)
#

class ShipmentLocation < ApplicationRecord
  belongs_to :inbound_shipment
  belongs_to :user

  def self.latest_available_location
    where(inbound_shipment_id: nil).order("location_number asc").first
  end

  def as_json(attrs = {})
    {
      id: id,
      name: name,
      location_number: location_number,
      inbound_shipment_id: inbound_shipment_id,
      created_at: created_at,
      updated_at: updated_at,
      shipment_name: inbound_shipment&.shipment_name,
      shipment_id: inbound_shipment&.shipment_id,
      shipment_destination: inbound_shipment&.destination_fulfillment_center_id,
      items_count: inbound_shipment&.inbound_shipment_items&.count,
      processing_remaining: inbound_shipment&.outbound_shipments&.where(removal_label_status: nil)&.count,
      user: inbound_shipment&.user,
      assigned_by: User.find_by_id(assigned_by)
    }
  end
end
