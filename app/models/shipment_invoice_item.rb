# == Schema Information
#
# Table name: shipment_invoice_items
#
#  id                       :integer          not null, primary key
#  title                    :string(255)
#  vendor_sku               :string(255)
#  upc                      :string(255)
#  quantity                 :integer          default(0)
#  quantity_in_case         :integer          default(0)
#  cost                     :float(24)        default(0.0)
#  total_price              :float(24)        default(0.0)
#  include_cost             :boolean          default(TRUE)
#  pack_quantity            :integer          default(0)
#  shipment_invoice_id      :integer
#  created_at               :datetime         not null
#  updated_at               :datetime         not null
#  inbound_shipment_item_id :integer
#  single                   :integer          default(0)
#  include_prep_fee         :boolean          default(TRUE)
#  picture_cost             :float(24)        default(0.0)
#

class ShipmentInvoiceItem < ApplicationRecord
  belongs_to :shipment_invoice
  belongs_to :inbound_shipment_item
  scope :costable, -> { where(include_cost: true) }
  after_save :set_single_quantity

  def as_json(attrs = {})
    super.tap do |hash|
      next unless inbound_shipment_item
      shipment_item_json = inbound_shipment_item.as_json
      vendoritem = inbound_shipment_item&.vendoritem
      hash[:asin] = vendoritem ? vendoritem&.vendorasin.try(:asin) : inbound_shipment_item&.sellersku&.vendorasin&.asin
      hash[:prep_instructions] = shipment_item_json[:prep_instruction]
      hash[:title] = shipment_item_json[:title]
      hash[:cost] = cost
      hash[:upc] = shipment_item_json[:upc]
      hash[:vendor_name] = vendor_name
      hash[:seller_sku] = inbound_shipment_item["seller_sku"]
    end
  end

  def set_single_quantity
    single = pack_quantity.to_i * quantity_in_case.to_i
    update_columns(single: single, total_price: single * cost)
  end

  def calculate_picture_cost
    pending_pos_ids = inbound_shipment_item.outbound_shipments.group(:workable_type).pluck(:workable_id)
    PendingPo.where(id: pending_pos_ids, hold_for_pictures: true).exists? ? 15 : 0
  end

  def prep_fee_total
    prep_fee_total = 0
    prep_instructions = inbound_shipment_item&.prep_instructions
    unless prep_instructions.nil?
      if prep_instructions.downcase.include?("Labeling".downcase)
        prep_fee_total += shipment_invoice.labeling_charges * pack_quantity
      end
      if prep_instructions.downcase.include?("Bubble".downcase)
        prep_fee_total += BUBBLE_CHARGES * pack_quantity
      end
      if prep_instructions.downcase.include?("Polybag".downcase) && quantity_in_case.to_i <= 1
        prep_fee_total += POLYBAG_CHARGES * pack_quantity
      end
      if prep_instructions.downcase.include?("Box".downcase)
        prep_fee_total += BOX_CHARGES * pack_quantity
      end
      if prep_instructions.downcase.include?("Taping".downcase)
        prep_fee_total += TAPING_CHARGES * pack_quantity
      end
    end
    if quantity_in_case.to_i > 1
      prep_fee_total += QUANTITY_IN_CASE_CHARGES * pack_quantity
    end
    prep_fee_total
  end

  def vendor_name
    inbound_shipment_item.vendoritem.vendor.name rescue "N/A"
  end

  def outbound_shipments
    inbound_shipment_item.outbound_shipments if inbound_shipment_item
  end

end
