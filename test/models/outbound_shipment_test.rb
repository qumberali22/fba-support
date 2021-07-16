# == Schema Information
#
# Table name: outbound_shipments
#
#  id                       :integer          not null, primary key
#  box_qty                  :integer          default(1)
#  show_case_qty            :integer          default(0)
#  case_qty                 :integer          default(1)
#  expired_date             :date
#  received_date            :date
#  case                     :boolean          default(TRUE)
#  created_at               :datetime         not null
#  updated_at               :datetime         not null
#  pending_po_id            :integer
#  bagger                   :boolean          default(FALSE), not null
#  stage_status             :string(255)      default("RECEIVED")
#  shipment_id              :string(255)
#  boxed_quantity           :integer          default(0)
#  workable_type            :string(255)
#  workable_id              :integer
#  working_quantity         :integer          default(0)
#  working_status           :string(255)
#  vendoritem_id            :integer
#  loose_box                :boolean          default(FALSE)
#  cost                     :float(24)
#  inbound_shipment_item_id :integer
#  in_shipment_quantity     :integer          default(0)
#  work_order_detail_id     :integer
#  by_new_flow              :boolean          default(FALSE)
#  on_create_box_status     :string(255)
#  label_index              :integer
#  ppo_bundle_quantity      :integer          default(1)
#  removed_from_belt        :integer          default(0)
#  removal_label_status     :string(255)
#  receiver_id              :integer
#  printed_labels_count     :integer          default(0)
#  po_name                  :string(255)
#  order_id                 :string(255)
#  removed_quantity         :integer          default(0)
#  location_item_id         :integer
#  sold_quantity            :integer          default(0)
#
# Indexes
#
#  index_outbound_shipments_on_inbound_shipment_item_id       (inbound_shipment_item_id)
#  index_outbound_shipments_on_pending_po_id                  (pending_po_id)
#  index_outbound_shipments_on_vendoritem_id                  (vendoritem_id)
#  index_outbound_shipments_on_workable_type_and_workable_id  (workable_type,workable_id)
#

require 'test_helper'

class OutboundShipmentTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
