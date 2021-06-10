# == Schema Information
#
# Table name: pending_po_index_arriveds
#
#  id                  :integer          not null, primary key
#  vendor_address_id   :integer
#  received_at         :datetime
#  tracking_number     :string(255)
#  user_id             :integer
#  pending_po_index_id :integer
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#
# Indexes
#
#  index_pending_po_index_arriveds_on_pending_po_index_id  (pending_po_index_id)
#  index_pending_po_index_arriveds_on_user_id              (user_id)
#

class PendingPoIndexArrived < ApplicationRecord
  belongs_to :user, optional: true
  belongs_to :pending_po_index, optional: true
  belongs_to :vendor_address, class_name: "Address", foreign_key: "vendor_address_id"

  def as_json(options = {})
    super.tap do |hash|
      hash[:ship_from] = vendor_address
      hash[:user] = user
      hash[:pending_po_index]=  pending_po_index.as_json(required_for_arrived: true)
    end
  end

end
