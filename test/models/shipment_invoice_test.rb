# == Schema Information
#
# Table name: shipment_invoices
#
#  id                    :integer          not null, primary key
#  name                  :string(255)
#  shipment_id           :string(255)
#  fulfillment_center_id :string(255)
#  ship_to               :string(255)
#  bill_to               :string(255)
#  new_box_charges       :float(24)        default(0.0)
#  pallete_label_charges :float(24)        default(0.0)
#  pallete_charges       :float(24)        default(0.0)
#  box_label_charges     :float(24)        default(0.0)
#  mix_2d_label_charges  :float(24)        default(0.0)
#  sold_as_set_charges   :float(24)        default(0.0)
#  discount              :float(24)        default(0.0)
#  tax_rate              :float(24)        default(0.0)
#  shipping_handling_fee :float(24)        default(0.0)
#  inbound_shipment_id   :integer
#  created_at            :datetime         not null
#  updated_at            :datetime         not null
#

require 'test_helper'

class ShipmentInvoiceTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
