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

require 'rails_helper'

RSpec.describe PendingPoIndexArrived, type: :model do
  pending "add some examples to (or delete) #{__FILE__}"
end
