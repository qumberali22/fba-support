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
  validates_uniqueness_of :user_id, scope:  [:year, :month], message: "aleready have this month invoice."
  has_many :storage_invoice_line_items
  has_many :locations, through: :storage_invoice_line_items

  before_create :set_attributes

  def set_attributes
    self.name = generate_storage_invoice_name
    self.month = I18n.l(Time.current, format: "%B")
    self.year = I18n.l(Time.current, format: "%Y")
    self.status = "Open"
  end

  def generate_storage_invoice_name
    "Storage Invoice - #{user.first_name} - #{Date.today.month}/#{(Date.today).year}"
  end

  def as_json(option={})
    super.tap do |hash|
      hash[:locations] = locations
      hash[:user_name] = user.full_name
      hash[:location_names] = locations.map(&:name)
    end
  end
end
