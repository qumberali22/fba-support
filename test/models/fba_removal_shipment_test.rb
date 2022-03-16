# == Schema Information
#
# Table name: fba_removal_shipments
#
#  id                         :integer          not null, primary key
#  request_date               :datetime
#  order_id                   :string(120)
#  shipment_date              :datetime
#  disposition                :string(20)
#  shipped_quantity           :integer          default(0)
#  carrier                    :text(65535)
#  tracking_number            :text(65535)
#  seller_sku_id              :bigint
#  user_id                    :integer
#  created_at                 :datetime         not null
#  updated_at                 :datetime         not null
#  received_quantity          :integer
#  user_recorded_condition    :string(255)
#  fnsku                      :string(255)
#  sellable_quantity          :integer
#  unsellable_quantity        :integer
#  user_note                  :text(65535)
#  relist_status              :string(255)
#  relist_asin                :string(255)
#  relist_sku                 :string(255)
#  relist_message             :string(255)
#  fulfilled                  :boolean          default(FALSE)
#  inventory_action           :string(255)
#  inventory_action_completed :boolean          default(FALSE)
#  assign_to_same_shipments   :boolean          default(FALSE)
#  removal_order_type         :string(255)
#  marketplace_id             :string(255)
#  company_id                 :integer
#  warehouse_action           :string(255)
#
# Indexes
#
#  index_fba_removal_shipments_on_company_id     (company_id)
#  index_fba_removal_shipments_on_seller_sku_id  (seller_sku_id)
#  index_fba_removal_shipments_on_user_id        (user_id)
#

require 'test_helper'

class FbaRemovalShipmentTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
