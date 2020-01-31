# == Schema Information
#
# Table name: locations
#
#  id             :integer          not null, primary key
#  pallet         :string(255)
#  row            :string(255)
#  user_id        :integer
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  removal_action :boolean          default(FALSE)
#
# Indexes
#
#  index_locations_on_user_id  (user_id)
#

class Location < ApplicationRecord
  belongs_to :user, optional: true
  has_many :location_histories
  has_many :location_items
  has_many :storage_invoice_line_items
  has_many :storage_invoices, through: :storage_invoice_line_items
  accepts_nested_attributes_for :location_items
  before_save :set_removal_action

  def set_removal_action
    self.removal_action = false if user_id_changed?
    true
  end

  def insert_items(items)
    lh = location_histories.find_by(user_id: user_id)
    lh.update(end_time: nil) if lh.present? && location_items.sum(:quantity) < 1
    items.to_a.each do |item|
      item[:storeditem_id] = fetch_item(item)
      return "Missing Parameters!" if [item[:storeditem_id]].any?(&:blank?)
      add_location_item(item)
    end
    'Items Added/Updated successfully!'
  end

  def add_location_item(item)
    location_item = location_items.where(user_id: user_id, storeditem_id: item[:storeditem_id]).first_or_create
    location_item.update(item_status: item[:item_status])
    location_item.update(sellable_quantity: item[:sellable_quantity].to_i) if item[:sellable_quantity].present?
    location_item.update(unsellable_quantity: item[:unsellable_quantity].to_i) if item[:unsellable_quantity].present?
    location_item
  end

  def fetch_item(item)
    case item[:item_status]
    when 'PackCount','General','Gated'
      item[:item_ref].to_i
    when 'Excessive'
    end
  end

  def add_items(items)
    lh = location_histories.find_by(user_id: user_id)
    lh.update(end_time: nil) if lh.present? && location_items.sum(:quantity) < 1
    items.to_a.each do |item|
      return "Missing Parameters!" if [item["storeditem_id"]].any?(&:blank?)
      update_or_add_location(item)
    end
    'Items Added/Updated successfully!'
  end

  def update_or_add_location(item)
    location_item = location_items.where(user_id: user_id, storeditem_id: item["storeditem_id"]).first_or_create
    location_item.update(sellable_quantity: item["sellable_quantity"].to_i) if item["sellable_quantity"].present?
    location_item.update(unsellable_quantity: item["unsellable_quantity"].to_i) if item["unsellable_quantity"].present?
    location_item
  end

  def remove_items_from_location(items)
    items.to_a.each do |item|
      return "Missing Parameters!" if item["storeditem_id"].blank?
      item = location_items.find_by(user_id: user_id, storeditem_id: item["storeditem_id"])
      item.destroy if item.present?
    end
    'Item Removed from location successfully!'
  end

  def as_json(attrs = {})
    {
      id: id,
      pallet: pallet,
      row: row
    }
  end

  def name
    "#{pallet}#{row}"
  end

end
