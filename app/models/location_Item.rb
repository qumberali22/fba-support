# == Schema Information
#
# Table name: location_items
#
#  id            :integer          not null, primary key
#  user_id       :integer
#  location_id   :integer
#  storeditem_id :integer
#  quantity      :integer
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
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
end
