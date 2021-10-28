# == Schema Information
#
# Table name: inbound_shipment_items
#
#  id                                 :integer          not null, primary key
#  inbound_shipment_id                :integer
#  seller_sku                         :string(255)
#  quantity_shipped                   :integer          default(0), not null
#  quantity_in_case                   :integer          default(1), not null
#  quantity_received                  :integer          default(0), not null
#  expired_date                       :date
#  created_at                         :datetime         not null
#  updated_at                         :datetime         not null
#  pending_po_id                      :integer
#  include_cost                       :boolean          default(TRUE)
#  pack_count                         :integer          default(0)
#  outbound_shipment_id               :integer
#  synced_status                      :boolean          default(FALSE)
#  done_synced_quantity               :integer          default(0)
#  sold_quantity_added_to_work_orders :integer
#  quantity_in_box                    :integer          default(0)
#  seller_sku_id                      :bigint
#
# Indexes
#
#  index_inbound_shipment_items_on_inbound_shipment_id   (inbound_shipment_id)
#  index_inbound_shipment_items_on_outbound_shipment_id  (outbound_shipment_id)
#  index_inbound_shipment_items_on_pending_po_id         (pending_po_id)
#  index_inbound_shipment_items_on_seller_sku            (seller_sku)
#  index_inbound_shipment_items_on_seller_sku_id         (seller_sku_id)
#

require 'test_helper'

class InboundShipmentItemTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
