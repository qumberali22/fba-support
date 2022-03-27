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
#  seller_sku_id       :bigint
#  inventory_action    :string(255)
#  fulfilled           :boolean          default(FALSE)
#  relist_status       :string(255)
#  relist_message      :text(65535)
#  relist_asin         :string(255)
#  relist_sku          :string(255)
#  marketplace_id      :string(255)
#
# Indexes
#
#  index_fba_fulfillment_removal_order_details_on_seller_sku_id  (seller_sku_id)
#  index_fba_fulfillment_removal_order_details_on_user_id        (user_id)
#

class FbaFulfillmentRemovalOrderDetail < ApplicationRecord
  # default_scope { where(marketplace_id: "ATVPDKIKX0DER") }
  belongs_to :user

  INVENTORY_ACTIONS = ['PUT_TO_STORAGE', 'DISPOSE','SHIP_BACK']

  def fba_removal_shipments(current_user)
    seller_sku = current_user.seller_skus.find_by(sku: sku)
    FbaRemovalShipment.where(order_id: order_id, seller_sku_id: seller_sku.try(:id))
  end

  def as_json(attrs = {})
    current_user = attrs[:current_user]
    super.tap do |hash|
      if attrs[:include_detail] == false
      else
        hash["fba_removal_shipments"] = fba_removal_shipments(current_user).as_json({include_detail: false})
      end
      hash["received_quantity"] = recieved_quantity_hash(current_user)
      hash["user"] = user
    end
  end

  def user
    User.find(user_id)
  end

  def recieved_quantity_hash(current_user)
    shipments = fba_removal_shipments(current_user)
    {
      total: shipments.sum(:received_quantity),
      sellable_quantity: shipments.sum(:sellable_quantity),
      unsellable_quantity: shipments.sum(:unsellable_quantity)
    }
  end
end
