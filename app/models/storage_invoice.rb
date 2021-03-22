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
#  declined             :boolean          default(FALSE)
#  warehouse_id         :integer
#  qb_charge_id         :string(255)
#
# Indexes
#
#  index_storage_invoices_on_user_id       (user_id)
#  index_storage_invoices_on_warehouse_id  (warehouse_id)
#

class StorageInvoice < ApplicationRecord
  belongs_to :user
  validates_uniqueness_of :user_id, scope:  [:year, :month, :warehouse_id], message: "already have this month invoice."
  has_many :storage_invoice_line_items
  has_many :locations, through: :storage_invoice_line_items

  scope :requested, -> { where.not(payment_requested_at: nil).where(paid_at: nil) }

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

  def payment_requested?
    payment_requested_at.present?
  end

  def total
    surcharge = user.surcharge_according_to_total grand_total
    (grand_total + surcharge).round(2)
  end

  def as_json(options={})
    super.tap do |hash|
      hash[:locations] = locations.as_json(location_items_required: true)
      hash[:user_name] = user.full_name
      hash[:location_names] = hash[:locations].map(&:name)
      next if options[:skip_stripe_details]

      hash[:current_default_source_bank] = current_default_source_bank
      hash[:account_last_four] = user.default_source.try(:last4)
    end
  end

  def current_default_source_bank
    return default_source_bank if paid? || payment_requested?

    (user.default_source_bank? == default_source_bank) ? default_source_bank : user.default_source_bank?
  end

  def account_last_four
    source_last_four.presence || user.default_source.try(:last4)
  end

  def set_charge charge_id
    update(paid_at: Time.now, qb_charge_id: charge_id)
  end

  def set_paid_date valid_charge
    update(paid_at: (valid_charge ? Time.now : nil),
           payment_requested_at: (valid_charge ? payment_requested_at : nil))
  end

  def grand_total
    storage_invoice_line_items.map(&:location_id).uniq.count * 35
  end
end
