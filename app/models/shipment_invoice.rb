# == Schema Information
#
# Table name: shipment_invoices
#
#  id                    :integer          not null, primary key
#  name                  :string(255)
#  shipment_id           :string(255)
#  fulfillment_center_id :string(255)
#  ship_to               :string(255)
#  bill_to               :string(255)
#  new_boxes             :float(24)        default(0.0)
#  pallete_labels        :float(24)        default(0.0)
#  pallets               :float(24)        default(0.0)
#  box_labels            :float(24)        default(0.0)
#  mix_2d_labels         :float(24)        default(0.0)
#  sold_as_set_count     :integer          default(0)
#  discount              :float(24)        default(0.0)
#  tax_rate              :float(24)        default(0.0)
#  shipping_handling_fee :float(24)        default(0.0)
#  inbound_shipment_id   :integer
#  created_at            :datetime         not null
#  updated_at            :datetime         not null
#  paid_date             :datetime
#  shipment_name         :string(255)
#  warehouse_charges     :float(24)
#  approval_date         :datetime
#  stripe_charge_id      :string(255)
#  payment_requested_at  :datetime
#  default_source_bank   :boolean          default(FALSE)
#  source_last_four      :string(255)
#  chargeable_total      :float(24)
#  declined              :boolean          default(FALSE)
#  archived              :boolean          default(FALSE)
#  bol_date              :date
#  notes                 :string(255)
#  qb_charge_id          :string(255)
#

class ShipmentInvoice < ApplicationRecord
  belongs_to :inbound_shipment

  has_many :shipment_invoice_items
  has_many :preparation_charges

  validates :inbound_shipment_id, uniqueness: true

  has_one :invoice_reference, as: :invoiceable

  accepts_nested_attributes_for :shipment_invoice_items
  accepts_nested_attributes_for :preparation_charges, allow_destroy: true

  scope :requested, -> { where.not(payment_requested_at: nil).where(paid_date: nil) }
  scope :declined, -> { where(declined: true) }
  scope :approved_and_declined, -> { where(declined: true).where.not(approval_date: nil) }
  scope :not_declined, -> { where(declined: false) }
  scope :approved, -> { where.not(approval_date: nil) }
  scope :not_charged, -> { where(paid_date: nil) }
  scope :paid_between, -> (start_date = Time.now - 1.day, end_date = Time.now) { where(paid_date: start_date..end_date) }

  after_create :generate_preparation_charges
  after_save :set_invoice_reference, :set_declined_status

  DEFAULT_PREPARATION_CHARGES = {
    "Warehouse Charges" => 2,
    "Sold as Set Count" => 0.18,
    "Mix 2D Labels" => 0.34,
    "Pallets" => 15,
    "Pallete Labels" => 0.34,
    "Box Labels" => 0.34
  }

  def as_json(attrs = {})
    include_shipment_items = attrs[:include_shipment_items].present? || false
    super.tap do |hash|
      hash["shipment_name"] = shipment_name.presence || inbound_shipment.name
      hash["inbound_shipment"] = inbound_shipment.as_json
      hash["preparation_charges"] = preparation_charges.as_json
      hash["shipment_invoice_items"] = shipment_invoice_items if include_shipment_items
      hash["ship_cost"] = product_cost
      hash["total"] = total_with_surcharge
      hash["prep_total"] = prep_total
    end
  end

  def product_cost
    shipment_invoice_items.where(include_cost: true).map{|item| item.single * item.cost.to_f}.sum
  end

  def shipped_at
    inbound_shipment&.shipped_at
  end

  def total_boxes
    inbound_shipment&.total_box_count
  end

  def credit_card_surcharge
    return nil if default_source_bank || paid_date.blank?

    surcharge(grand_total).round(2)
  end

  def pallet_cost
    preparation_charges.pallets.sum{|prep_charge|  prep_charge.units * prep_charge.unit_price}.round(2)
  end

  def tax
    (prep_total * tax_rate.to_f * 0.01).round(2)
  end

  def current_default_source_bank
    (user.default_source_bank? == default_source_bank) ? default_source_bank : user.default_source_bank?
  end

  def account_last_four
    source_last_four.presence || user.default_source.try(:last4)
  end

  def generate_preparation_charges
    DEFAULT_PREPARATION_CHARGES.keys.each do |charge_type|
      prep_charge = preparation_charges.find_or_create_by(
                      charge_type: charge_type
                    )
      prep_charge.update(
        units: (send(charge_type.downcase.split(" ").join("_"))).to_i,
        unit_price: DEFAULT_PREPARATION_CHARGES[charge_type]
      )
    end
  end

  def set_invoice_reference
    invoice_ref = invoice_reference.nil? ? self.build_invoice_reference  : invoice_reference
    if approval_date.blank?
      invoice_ref.destroy
    else
      invoice_ref.update(
        amount_due: total,
        amount_paid: paid_date ? total : 0,
        tax: (prep_total * tax_rate.to_f * 0.01),
        invoice_name: shipment_name.presence || inbound_shipment.name,
        paid_at: paid_date,
        approved_at: approval_date,
        invoiceable: self,
        user_id: inbound_shipment.user.id
      )
    end
  end

  def total
    (grand_total + surcharge(grand_total)).round(2)
  end

  def surcharge total
    (total * 3.5 * 0.01)
  end

  def total_with_surcharge
    total_without_surcharge = grand_total
    total_without_surcharge + surcharge(total_without_surcharge)
  end

  def prep_total
    return 0 if inbound_shipment.blank? || shipment_invoice_items.blank?

    shipment_invoice_items.where(include_prep_fee: true).map(&:prep_fee_total).sum.round(2) + preparation_charges.sum("units * unit_price") + shipment_invoice_items.sum(&:picture_cost)
  end

  def sub_total
    shipment_invoice_items.where(include_cost: true).sum("total_price")
  end

  def approved?
    approval_date.present?
  end

  def paid?
    paid_date.present?
  end

  def user
    inbound_shipment.user
  end

  def set_charge charge_id
    update(paid_date: Time.now, qb_charge_id: charge_id)
  end


  def set_paid_date valid_charge
    update(paid_date: (valid_charge ? Time.now : nil),
           payment_requested_at: (valid_charge ? payment_requested_at : nil),
           declined: !(valid_charge))
  end

  def grand_total
    total_prep = prep_total
    (sub_total.round(2) + total_prep + shipping_handling_fee.to_f - discount.to_f + (total_prep * tax_rate.to_f * 0.01)).round(2)
  end

  def labeling_charges
    (created_at > "20 April 2020".to_date.end_of_day) ? 0.34 : 0.22
  end

  def set_declined_status
    update_columns(declined: false) if paid_date.present?
  end

  def total_units
    shipment_invoice_items.sum(:pack_quantity)
  end
end
