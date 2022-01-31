# == Schema Information
#
# Table name: shipment_invoice_items
#
#  id                       :integer          not null, primary key
#  title                    :string(255)
#  vendor_sku               :string(255)
#  upc                      :string(255)
#  quantity                 :integer          default(0)
#  quantity_in_case         :integer          default(0)
#  cost                     :float(24)        default(0.0)
#  total_price              :float(24)        default(0.0)
#  include_cost             :boolean          default(TRUE)
#  pack_quantity            :integer          default(0)
#  shipment_invoice_id      :integer
#  created_at               :datetime         not null
#  updated_at               :datetime         not null
#  inbound_shipment_item_id :integer
#  single                   :integer          default(0)
#  include_prep_fee         :boolean          default(TRUE)
#  picture_cost             :float(24)        default(0.0)
#

require 'test_helper'

class ShipmentInvoiceItemTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
