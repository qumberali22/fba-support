# == Schema Information
#
# Table name: location_items
#
#  id             :integer          not null, primary key
#  user_id        :integer
#  location_id    :integer
#  storeditem_id  :integer
#  quantity       :integer
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  relist_status  :string(255)
#  relist_asin    :string(255)
#  relist_sku     :string(255)
#  relist_message :string(255)
#
# Indexes
#
#  index_location_items_on_location_id    (location_id)
#  index_location_items_on_storeditem_id  (storeditem_id)
#  index_location_items_on_user_id        (user_id)
#

class LocationItem < ApplicationRecord
  belongs_to :storeditem, class_name: 'Vendoritem'
  belongs_to :user
  belongs_to :location
  validates_uniqueness_of :user_id, scope: [:storeditem_id, :location_id]

  def as_json(attrs = {})
    {
      id: id,
      quantity: quantity,
      location: location,
      user: user,
      stored_item: storeditem,
      relist_status: relist_status,
      relist_message: relist_message,
      relist_sku: relist_sku,
      relist_asin: relist_asin,
    }
  end

  def auto_add_to_po(vendor_item, update_po = true)
    purchase_order = Po.find_by(vendoritem_id: vendor_item.id)
    quantity_to_be_added = quantity.to_i > 0 ? quantity : shipped_quantity
    if purchase_order and update_po
      total_quantity = (purchase_order.order_quantity || 0) + quantity
      purchase_order.update(order_quantity: total_quantity)
    else
      purchase_order = Po.find_or_create_by(vendoritem_id: vendor_item.id)
      purchase_order.update(order_quantity: quantity) if update_po
    end
    purchase_order
  end

end
