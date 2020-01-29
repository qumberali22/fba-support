# == Schema Information
#
# Table name: pending_po_indices
#
#  id                 :integer          not null, primary key
#  po_index           :integer
#  po_name            :string(255)
#  vendor_id          :integer
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  pending_status     :integer          default("")
#  company_address_id :integer
#  vendor_address_id  :integer
#
# Indexes
#
#  index_pending_po_indices_on_vendor_id  (vendor_id)
#

require 'test_helper'

class PendingPoIndexTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
