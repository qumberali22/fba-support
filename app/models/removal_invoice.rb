# == Schema Information
#
# Table name: removal_invoices
#
#  id                   :integer          not null, primary key
#  name                 :string(255)
#  user_id              :integer
#  status               :string(255)
#  month                :string(255)
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#  approval_date        :datetime
#  paid_at              :datetime
#  year                 :string(255)
#  stripe_charge_id     :string(255)
#  payment_requested_at :datetime
#  default_source_bank  :boolean          default(FALSE)
#  source_last_four     :string(255)
#  chargeable_total     :float(24)
#  declined             :boolean          default(FALSE)
#  qb_charge_id         :string(255)
#
# Indexes
#
#  index_removal_invoices_on_user_id  (user_id)
#

class RemovalInvoice < ApplicationRecord
  belongs_to :user
  has_many :removal_box_invoices

  has_one :invoice_reference, as: :invoiceable

  scope :requested, -> { where.not(payment_requested_at: nil).where(paid_at: nil) }

  after_save :set_invoice_reference

  def as_json(option={})
    super.tap do |hash|
      hash[:removal_box_invoices] = removal_box_invoices
      hash[:user_name] = user.full_name
      hash[:current_default_source_bank] = current_default_source_bank
      hash[:account_last_four] = account_last_four
    end
  end

  def current_default_source_bank
    (user.default_source_bank? == default_source_bank) ? default_source_bank : user.default_source_bank?
  end

  def account_last_four
    source_last_four.presence || user.default_source.try(:last4)
  end

  def generate_removal_invoice_name
    "Removal Invoice - #{user.first_name} - #{month}/#{Date.today.year}"
  end

  def set_invoice_reference
    invoice_ref = invoice_reference.nil? ? self.build_invoice_reference  : invoice_reference
    if approval_date.blank?
      invoice_ref.destroy
    else
      invoice_ref.update(
        amount_due: total,
        amount_paid: paid_at ? total : 0,
        tax: 0.0,
        invoice_name: name,
        paid_at: paid_at,
        approved_at: approval_date,
        invoiceable: self,
        user_id: user.id
      )
    end
  end

  def total
    surcharge = user.surcharge_according_to_total grand_total
    (grand_total + surcharge).round(2)
  end

  def approved?
    status == "Closed"
  end

  def paid?
    paid_at.present?
  end

  def set_charge charge_id
    update(paid_at: Time.now, stripe_charge_id: charge_id)
  end

  def set_paid_date valid_charge
    update(paid_at: (valid_charge ? Time.now : nil),
           payment_requested_at: (valid_charge ? payment_requested_at : nil))
  end

  def grand_total
    removal_box_invoices.sum("box_amount + units_amount")
  end

end
