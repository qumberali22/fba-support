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
#  new_boxes             :float(24)        default(0.0)
#  pallete_labels        :float(24)        default(0.0)
#  pallets               :float(24)        default(0.0)
#  box_labels            :float(24)        default(0.0)
#  mix_2d_labels         :float(24)        default(0.0)
#  sold_as_set_count     :integer          default(0)
#  discount              :float(24)        default(0.0)
#  tax_rate              :float(24)        default(0.0)
#  shipping_handling_fee :float(24)        default(0.0)
#  inbound_shipment_id   :integer
#  created_at            :datetime         not null
#  updated_at            :datetime         not null
#  paid_date             :datetime
#  shipment_name         :string(255)
#  warehouse_charges     :float(24)
#  approval_date         :datetime
#  stripe_charge_id      :string(255)
#  payment_requested_at  :datetime
#  default_source_bank   :boolean          default(FALSE)
#  source_last_four      :string(255)
#  chargeable_total      :float(24)
#  declined              :boolean          default(FALSE)
#  archived              :boolean          default(FALSE)
#  bol_date              :date
#  notes                 :string(255)
#  qb_charge_id          :string(255)
#

require 'test_helper'

class ShipmentInvoiceTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
