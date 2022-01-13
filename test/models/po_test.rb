# == Schema Information
#
# Table name: pos
#
#  id                    :integer          not null, primary key
#  order_quantity        :integer
#  vendoritem_id         :integer
#  created_at            :datetime         not null
#  updated_at            :datetime         not null
#  received_qty          :integer          default(0)
#  po_status_id          :integer          default(0)
#  location_item_id      :integer
#  bundle_quantity       :integer
#  case_quantity         :integer
#  sku_status            :string(255)
#  automatic_generated   :boolean          default(FALSE)
#  ship_fee              :float(24)        default(0.0)
#  list_price            :float(24)
#  feed_id               :integer
#  is_refresh_first_time :boolean          default(FALSE)
#
# Indexes
#
#  index_pos_on_feed_id           (feed_id)
#  index_pos_on_location_item_id  (location_item_id)
#  index_pos_on_po_status_id      (po_status_id)
#  index_pos_on_vendoritem_id     (vendoritem_id)
#

require 'test_helper'

class PoTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
