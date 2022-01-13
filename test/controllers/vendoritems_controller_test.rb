# == Schema Information
#
# Table name: vendoritems
#
#  id               :integer          not null, primary key
#  cost             :decimal(64, 2)   default(0.0), not null
#  vendortitle      :text(16777215)
#  vendorasin_id    :bigint
#  vendor_id        :integer
#  asin             :string(11)
#  upc              :string(20)
#  isbn             :string(255)
#  ean              :string(255)
#  created_at       :datetime         not null
#  updated_at       :datetime         not null
#  vendorsku        :string(120)      default("")
#  packcount        :integer          default(1)
#  seller_sku_id    :bigint
#  pre_defined_sku  :string(255)
#  min_price        :decimal(10, 2)   default(0.0)
#  max_price        :decimal(10, 2)   default(0.0)
#  item_description :text(16777215)
#  case_quantity    :integer
#  inbound_fee      :float(24)
#  catalog_cost     :float(24)        default(0.0)
#  marketplace_id   :string(255)
#
# Indexes
#
#  index_vendoritems_on_asin_and_upc                 (asin,upc)
#  index_vendoritems_on_case_quantity                (case_quantity)
#  index_vendoritems_on_seller_sku_id                (seller_sku_id)
#  index_vendoritems_on_vendor_id                    (vendor_id)
#  index_vendoritems_on_vendorasin_id                (vendorasin_id)
#  index_vendoritems_on_vendorasin_id_and_vendor_id  (vendorasin_id,vendor_id) UNIQUE
#  index_vendoritems_on_vendorsku                    (vendorsku)
#

require 'test_helper'

class VendoritemsControllerTest < ActionDispatch::IntegrationTest
  # test "the truth" do
  #   assert true
  # end
end
