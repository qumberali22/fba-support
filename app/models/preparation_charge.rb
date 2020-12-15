# == Schema Information
#
# Table name: preparation_charges
#
#  id                  :integer          not null, primary key
#  charge_type         :string(255)
#  units               :integer          default(0)
#  unit_price          :float(24)        default(0.0)
#  shipment_invoice_id :integer
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#

class PreparationCharge < ApplicationRecord
  belongs_to :shipment_invoice

  scope :pallets, -> { where(charge_type: "Pallets") }
end
