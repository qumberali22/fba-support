# == Schema Information
#
# Table name: locations
#
#  id         :integer          not null, primary key
#  pallet     :string(255)
#  row        :string(255)
#  user_id    :integer
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
# Indexes
#
#  index_locations_on_user_id  (user_id)
#

class Location < ApplicationRecord
  belongs_to :user, optional: true
  has_many :location_histories
  has_many :location_items
  accepts_nested_attributes_for :location_items

  def add_items(items)
    lh = location_histories.find_by(user_id: user_id)
    lh.update(end_time: nil) if lh.present? && location_items.sum(:quantity) < 1
    items.each do |item|
      location_item = location_items.where(user_id: user_id, storeditem_id: item["storeditem_id"]).first_or_create
      location_item.update(quantity: item["quantity"])
    end
  end

  def remove_items_from_location(items)
    items.each do |item|
      item = location_items.find_by(user_id: user_id, storeditem_id: item["storeditem_id"])
      item.destroy if item.present?
    end
  end

  def as_json(attrs = {})
    {
      id: id,
      pallet: pallet,
      row: row
    }
  end

end
