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

  def as_json(attrs = {})
    {
      id: id,
      location_id: location_id,
      user_id: user_id,
      stored_item: storeditem,
      relist_status: relist_status,
      relist_message: relist_message,
      relist_sku: relist_sku,
      relist_asin: relist_asin,
    }
  end
end
