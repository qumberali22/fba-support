# == Schema Information
#
# Table name: inbound_shipment_items
#
#  id                   :integer          not null, primary key
#  inbound_shipment_id  :integer
#  seller_sku           :string(255)
#  quantity_shipped     :integer          default(0), not null
#  quantity_in_case     :integer          default(1), not null
#  quantity_received    :integer          default(0), not null
#  expired_date         :date
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#  pending_po_id        :integer
#  include_cost         :boolean          default(TRUE)
#  pack_count           :integer          default(0)
#  outbound_shipment_id :integer
#
# Indexes
#
#  index_inbound_shipment_items_on_inbound_shipment_id   (inbound_shipment_id)
#  index_inbound_shipment_items_on_outbound_shipment_id  (outbound_shipment_id)
#  index_inbound_shipment_items_on_pending_po_id         (pending_po_id)
#  index_inbound_shipment_items_on_seller_sku            (seller_sku)
#

class InboundShipmentItem < ApplicationRecord
  belongs_to  :inbound_shipment
  belongs_to  :pending_po
  has_many :shipment_invoice_items

  def prep_fee_summary
    prep_fee_summary = ""
    sku = pending_po&.vendoritem&.seller_sku
    unless sku&.prepinstruction.nil?
      if sku&.prepinstruction.downcase.include? "Labeling".downcase
        prep_fee_summary = prep_fee_summary + "Labeling $#{number_to_currency(0.22 * quantity_shipped)}, "
      end
      if sku&.prepinstruction.downcase.include? "Bubble".downcase
        prep_fee_summary = prep_fee_summary + "Bubble $#{number_to_currency(0.80 * quantity_shipped)}, "
      end
      if sku&.prepinstruction.downcase.include? "Polybag".downcase
        prep_fee_summary = prep_fee_summary + "Polybag $#{number_to_currency(0.46 * quantity_shipped)}, "
      end
      if sku&.prepinstruction.downcase.include? "Box".downcase
        prep_fee_summary = prep_fee_summary + "Box $#{number_to_currency(1.5 * quantity_shipped)}, "
      end
      if sku&.prepinstruction.downcase.include? "Taping".downcase
        prep_fee_summary = prep_fee_summary + "Taping $#{number_to_currency(0.22 * quantity_shipped)}, "
      end
      if pending_po&.vendoritem&.packcount > 1
        prep_fee_summary = prep_fee_summary + "Pack $#{number_to_currency(0.46 * quantity_shipped)}, "
      end
    end

    prep_fee_summary.chomp(", ")
  end

  def prep_fee_total
    prep_fee_total = 0
    sku = pending_po&.vendoritem&.seller_sku

    unless sku&.prepinstruction.nil?
      if sku&.prepinstruction.downcase.include? "Labeling".downcase
        prep_fee_total += 0.22 * quantity_shipped
      end
      if sku&.prepinstruction.downcase.include? "Bubble".downcase
        prep_fee_total += 0.80 * quantity_shipped
      end
      if sku&.prepinstruction.downcase.include? "Polybag".downcase
        prep_fee_total += 0.46 * quantity_shipped
      end
      if sku&.prepinstruction.downcase.include? "Box".downcase
        prep_fee_total += 1.5 * quantity_shipped
      end
      if sku&.prepinstruction.downcase.include? "Taping".downcase
        prep_fee_total += 0.22 * quantity_shipped
      end
    end
    if pending_po&.vendoritem&.packcount.to_i > 1
      prep_fee_total += 0.46 * quantity_shipped
    end
    prep_fee_total
  end

  def item_cost
    unless pending_po&.vendoritem.nil?
      quantity_shipped * pending_po.vendoritem.packcount * pending_po.cost
    else
      0
    end
  end


  def item_name
    SellerSku.find_by(sku: seller_sku).try(:item_name).presence || "N/A"
  end

  def as_json(option={})
    super.except("created_at", "updated_at").tap do |hash|
      next if pending_po.nil? || pending_po.vendoritem.nil?
      hash[:title] = pending_po&.vendoritem&.vendorasin&.name
      hash[:vendor_sku] = pending_po&.vendoritem&.vendorsku
      hash[:upc] = pending_po&.vendoritem&.upc
      hash[:quantity] = quantity_shipped
      hash[:quantity_in_case] = pending_po&.vendoritem&.packcount
      hash[:cost_price] = pending_po.try(:cost)
      hash[:total_price] = pending_po.try(:cost).to_f * quantity_shipped.to_f * try(:pending_po).try(:vendoritem).try(:packcount)
      hash[:prep_instruction] = pending_po.try(:vendoritem).try(:seller_sku).try(:prepinstruction)
    end
  end

  def quantity_for_invoice
    quantity_shipped * pending_po.try(:vendoritem).try(:packcount).to_i
  end

  private
  def number_to_currency(str)
    ActionController::Base.helpers.number_to_currency(str, delimiter: "", unit: "").to_f
  end
end
