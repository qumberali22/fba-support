# == Schema Information
#
# Table name: fba_removal_shipments
#
#  id               :integer          not null, primary key
#  request_date     :datetime
#  order_id         :string(120)
#  shipment_date    :datetime
#  disposition      :string(20)
#  shipped_quantity :integer          default(0)
#  carrier          :string(70)
#  tracking_number  :string(100)
#  seller_sku_id    :integer
#  user_id          :integer
#  created_at       :datetime         not null
#  updated_at       :datetime         not null
#
# Indexes
#
#  index_fba_removal_shipments_on_seller_sku_id  (seller_sku_id)
#  index_fba_removal_shipments_on_user_id        (user_id)
#  unique_index                                  (seller_sku_id,order_id,tracking_number) UNIQUE
#

class FbaRemovalShipment < ApplicationRecord
  belongs_to :user
  belongs_to :seller_sku

  def fba_removal_order
    FbaFulfillmentRemovalOrderDetail.find_by(order_id: order_id, sku: seller_sku.sku)
  end

  def as_json(attrs = {})
    super.tap do |hash|
      hash["fba_removal_order"] = fba_removal_order.as_json
    end
  end
end
