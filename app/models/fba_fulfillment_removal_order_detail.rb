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
#  requested_quantity  :integer
#  cancelled_quantity  :integer
#  disposed_quantity   :integer
#  shipped_quantity    :integer
#  in_process_quantity :integer
#  removal_fee         :float(24)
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

class FbaFulfillmentRemovalOrderDetail < ApplicationRecord
  belongs_to :user

  def fba_removal_shipments(current_user)
    seller_sku_id = current_user.seller_skus.find_by_sku(sku).id rescue nil
    FbaRemovalShipment.where(order_id: order_id, seller_sku_id: seller_sku_id)
  end

  def as_json(attrs = {})
    current_user = attrs[:current_user]
    super.tap do |hash|
      hash["received_quantity"] = fba_removal_shipments(current_user).sum(:received_quantity)
    end
  end
end
