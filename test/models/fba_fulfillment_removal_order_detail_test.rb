# == Schema Information
#
# Table name: fba_fulfillment_removal_order_details
#
#  id                  :integer          not null, primary key
#  request_date        :datetime
#  order_id            :string(255)
#  order_type          :string(255)
#  order_status        :string(255)
#  last_updated_date   :datetime
#  sku                 :string(255)
#  fnsku               :string(255)
#  disposition         :string(255)
#  requested_quantity  :string(255)
#  cancelled_quantity  :string(255)
#  disposed_quantity   :string(255)
#  shipped_quantity    :string(255)
#  in_process_quantity :string(255)
#  removal_fee         :string(255)
#  currency            :string(255)
#  user_id             :integer
#  inventory_action    :string(255)
#  seller_sku_id       :integer
#  fulfilled           :boolean          default(FALSE)
#  relist_status       :string(255)
#  relist_message      :text(65535)
#  relist_asin         :string(255)
#  relist_sku          :string(255)
#
# Indexes
#
#  index_fba_fulfillment_removal_order_details_on_seller_sku_id  (seller_sku_id)
#  index_fba_fulfillment_removal_order_details_on_user_id        (user_id)
#

require 'test_helper'

class FbaFulfillmentRemovalOrderDetailTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
