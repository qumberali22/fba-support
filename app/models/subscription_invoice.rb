# == Schema Information
#
# Table name: subscription_invoices
#
#  id                        :integer          not null, primary key
#  invoice_name              :string(255)
#  description               :string(255)
#  stripe_id                 :string(255)
#  user_id                   :integer
#  amount_due                :float(24)
#  amount_paid               :float(24)
#  invoice_type              :string(255)
#  invoice_from              :datetime
#  invoice_to                :datetime
#  status                    :string(255)
#  created_at                :datetime         not null
#  updated_at                :datetime         not null
#  skip_failure_notification :boolean          default(FALSE)
#
# Indexes
#
#  index_subscription_invoices_on_invoice_name  (invoice_name)
#  index_subscription_invoices_on_status        (status)
#  index_subscription_invoices_on_stripe_id     (stripe_id) UNIQUE
#  index_subscription_invoices_on_user_id       (user_id)
#

class SubscriptionInvoice < ApplicationRecord
  belongs_to :user
  has_one :invoice_reference, as: :invoiceable
  after_save :set_invoice_reference
  scope :not_voided, -> {where.not(status: ["void", "draft"])}

  def update_information params
    from_date = DateTime.strptime(params["data"]["object"]["lines"]["data"][0]["period"]["start"].to_s,'%s')
    to_date = DateTime.strptime(params["data"]["object"]["lines"]["data"][0]["period"]["end"].to_s,'%s')
    update(
      invoice_name: "#{user.full_name} - Subscription Invoice - #{from_date.strftime('%d/%b/%y')} - #{to_date.strftime('%d/%b/%y')}",
      invoice_from: from_date,
      invoice_to: to_date,
      invoice_type: params["data"]["object"]["billing_reason"],
      amount_due: params["data"]["object"]["amount_due"],
      amount_paid: params["data"]["object"]["amount_paid"],
      status: params["data"]["object"]["status"],
      description: params["data"]["object"]["lines"]["data"][0]["description"]
    )
    invoice_expired = (params["data"]["object"]["status"] == "uncollectible")
    user.update(valid_subscription: !(invoice_expired))
  end

  def update_information_by_qb(subscription, charge)
    update(
      invoice_name: "#{user.full_name} - Subscription Invoice - #{invoice_from.strftime('%d/%b/%y')} - #{invoice_to.strftime('%d/%b/%y')}",
      invoice_type: "subscription_cycle",
      amount_due: 0.0,
      amount_paid: charge[:result]["amount"],
      status: (charge[:result]["status"] == "CAPTURED") ? "paid" : charge[:result]["status"],
      description: charge[:result]["description"]
    )
  end

  def unpaid?
    ["open", "uncollectible"].include?(status)
  end

  def set_invoice_reference
    invoice_ref = invoice_reference.nil? ? self.build_invoice_reference  : invoice_reference
    invoice_ref.update(
      amount_due: amount_due.to_f / 100,
      amount_paid: amount_paid.to_f / 100,
      tax: 0.0,
      invoice_name: invoice_name,
      paid_at: status == "paid" ? invoice_from : nil,
      approved_at: invoice_from,
      invoiceable: self,
      user_id: user.id
    )
  end

  def as_json(attrs = {})
    super.tap do |hash|
      hash["user"] = user
      if description&.include? "Plan:"
        hash["amount_due"] = amount_due.to_f
        hash["amount_paid"] = amount_paid.to_f
      else
        hash["amount_due"] = amount_due.to_f / 100
        hash["amount_paid"] = amount_paid.to_f / 100
      end
    end
  end
end
