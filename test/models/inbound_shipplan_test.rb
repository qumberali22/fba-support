# == Schema Information
#
# Table name: inbound_shipplans
#
#  id                                :integer          not null, primary key
#  postal_code                       :string(255)
#  name                              :string(255)
#  country_code                      :string(255)
#  state_or_province_code            :string(255)
#  address_line2                     :string(255)
#  address_line1                     :string(255)
#  city                              :string(255)
#  are_cases_required                :boolean          default(FALSE)
#  shipplan_id                       :string(255)      not null
#  shipment_name                     :string(255)
#  destination_fulfillment_center_id :string(255)
#  label_prep_type                   :string(255)
#  checked_date                      :date
#  partnered_estimate                :decimal(64, 2)   default(0.0)
#  shipplan_status                   :string(255)      default("PLAN")
#  user_id                           :integer
#  created_at                        :datetime         not null
#  updated_at                        :datetime         not null
#  ship_to_city                      :string(255)
#  ship_to_postal_code               :string(255)
#  ship_to_name                      :string(255)
#  ship_to_address1                  :string(255)
#  ship_to_address2                  :string(255)
#  ship_to_state                     :string(255)
#
# Indexes
#
#  index_inbound_shipplans_on_shipplan_id  (shipplan_id) UNIQUE
#  index_inbound_shipplans_on_user_id      (user_id)
#

require 'test_helper'

class InboundShipplanTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
