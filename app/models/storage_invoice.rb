# == Schema Information
#
# Table name: storage_invoices
#
#  id                   :integer          not null, primary key
#  name                 :string(255)
#  user_id              :integer
#  status               :string(255)
#  month                :string(255)
#  year                 :string(255)
#  approval_date        :datetime
#  paid_at              :datetime
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#  stripe_charge_id     :string(255)
#  payment_requested_at :datetime
#  default_source_bank  :boolean          default(FALSE)
#  source_last_four     :string(255)
#  chargeable_total     :float(24)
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

  def approved?
    status == "Closed"
  end

  def paid?
    paid_at.present?
  end

  def total
    surcharge = (grand_total * 3.5 * 0.01)
    (grand_total + surcharge).round(2)
  end

  def as_json(option={})
    super.tap do |hash|
      hash[:locations] = locations
      hash[:user_name] = user.full_name
      hash[:location_names] = locations.map(&:name)
    end
  end

  def set_charge charge_id
    update(paid_at: Time.now, stripe_charge_id: charge_id)
  end

  def grand_total
    storage_invoice_line_items.map(&:location_id).uniq.count * 35
  end
end
