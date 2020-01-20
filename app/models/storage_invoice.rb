# == Schema Information
#
# Table name: storage_invoices
#
#  id         :integer          not null, primary key
#  created_at :datetime         not null
#  updated_at :datetime         not null
#

class StorageInvoice < ApplicationRecord
  belongs_to :user
  validates_uniqueness_of :user_id, scope:  [:year, :month]
  has_many :storage_invoice_line_items
  has_many :locations, through: :storage_invoice_line_items

  def generate_storage_invoice_name
    "Removal Invoice - #{user.first_name} - #{month}/#{(Date.today - 1.month).year}"
  end

  def as_json(option={})
    super.tap do |hash|
      hash[:locations] = locations
      hash[:user_name] = user.full_name
      hash[:location_names] = locations.map(&:name)
    end
  end
end
