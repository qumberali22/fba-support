# == Schema Information
#
# Table name: ship_cus_invoices
#
#  id                  :integer          not null, primary key
#  inbound_shipment_id :integer
#  invoice_name        :string(255)      not null
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#  paid_date           :datetime
#  box_charges         :float(24)
#  new_box_count       :integer          default(0)
#
# Indexes
#
#  index_ship_cus_invoices_on_inbound_shipment_id  (inbound_shipment_id)
#

require 'test_helper'

class ShipCusInvoiceTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
