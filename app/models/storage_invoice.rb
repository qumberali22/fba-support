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
  has_many :location_histories, dependent: :destroy
  has_many :locations, through: :location_histories
  validates :month, uniqueness: { scope: :year }

  def generate_storage_invoice_name
    "Removal Invoice - #{user.first_name} - #{month}/#{(Date.today - 1.month).year}"
  end

  def as_json(option={})
    super.tap do |hash|
      hash[:locations] = locations
      hash[:user_name] = user.full_name
    end
  end
end
