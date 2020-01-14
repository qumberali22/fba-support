# == Schema Information
#
# Table name: storage_invoices
#
#  id            :integer          not null, primary key
#  name          :string(255)
#  user_id       :integer
#  status        :string(255)
#  month         :string(255)
#  year          :string(255)
#  approval_date :datetime
#  paid_at       :datetime
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#
# Indexes
#
#  index_storage_invoices_on_user_id  (user_id)
#

class StorageInvoice < ApplicationRecord
  belongs_to :user
  validates_uniqueness_of :user_id, scope:  [:year, :month], message: "aleready have this month invoice."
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
