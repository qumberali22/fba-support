# == Schema Information
#
# Table name: inbound_shipment_items
#
#  id                                 :integer          not null, primary key
#  inbound_shipment_id                :integer
#  seller_sku                         :string(255)
#  quantity_shipped                   :integer          default(0), not null
#  quantity_in_case                   :integer          default(1), not null
#  quantity_received                  :integer          default(0), not null
#  expired_date                       :date
#  created_at                         :datetime         not null
#  updated_at                         :datetime         not null
#  pending_po_id                      :integer
#  include_cost                       :boolean          default(TRUE)
#  pack_count                         :integer          default(0)
#  outbound_shipment_id               :integer
#  synced_status                      :boolean          default(FALSE)
#  done_synced_quantity               :integer          default(0)
#  sold_quantity_added_to_work_orders :integer
#  quantity_in_box                    :integer          default(0)
#  seller_sku_id                      :bigint
#
# Indexes
#
#  index_inbound_shipment_items_on_inbound_shipment_id   (inbound_shipment_id)
#  index_inbound_shipment_items_on_outbound_shipment_id  (outbound_shipment_id)
#  index_inbound_shipment_items_on_pending_po_id         (pending_po_id)
#  index_inbound_shipment_items_on_seller_sku            (seller_sku)
#  index_inbound_shipment_items_on_seller_sku_id         (seller_sku_id)
#

class InboundShipmentItem < ApplicationRecord
  belongs_to  :inbound_shipment
  belongs_to  :pending_po
  belongs_to  :sellersku, class_name: "SellerSku", foreign_key: "seller_sku_id"
  has_many :shipment_invoice_items
  has_many :outbound_shipments
  has_many :box_items
  has_many :s_boxes, through: :box_items

  def prep_fee_summary
    prep_fee_summary = ""
    sku = item_sku
    unless sku&.prepinstruction.nil?
      if sku&.prepinstruction.downcase.include? "Labeling".downcase
        prep_fee_summary = prep_fee_summary + "Labeling $#{number_to_currency(LABELING_CHARGES * quantity_shipped)}, "
      end
      if sku&.prepinstruction.downcase.include? "Bubble".downcase
        prep_fee_summary = prep_fee_summary + "Bubble $#{number_to_currency(BUBBLE_CHARGES * quantity_shipped)}, "
      end
      if sku&.prepinstruction.downcase.include? "Polybag".downcase
        prep_fee_summary = prep_fee_summary + "Polybag $#{number_to_currency(POLYBAG_CHARGES * quantity_shipped)}, "
      end
      if sku&.prepinstruction.downcase.include? "Box".downcase
        prep_fee_summary = prep_fee_summary + "Box $#{number_to_currency(BOX_CHARGES * quantity_shipped)}, "
      end
      if sku&.prepinstruction.downcase.include? "Taping".downcase
        prep_fee_summary = prep_fee_summary + "Taping $#{number_to_currency(TAPING_CHARGES * quantity_shipped)}, "
      end
      if bundle_quantity > 1
        prep_fee_summary = prep_fee_summary + "Pack $#{number_to_currency(QUANTITY_IN_CASE_CHARGES * quantity_shipped)}, "
      end
    end

    prep_fee_summary.chomp(", ")
  end

  def prep_fee_total
    prep_fee_total = 0
    sku = item_sku

    unless sku&.prepinstruction.nil?
      if sku&.prepinstruction.downcase.include? "Labeling".downcase
        prep_fee_total += LABELING_CHARGES * quantity_shipped
      end
      if sku&.prepinstruction.downcase.include? "Bubble".downcase
        prep_fee_total += BUBBLE_CHARGES * quantity_shipped
      end
      if (sku&.prepinstruction.downcase.include? "Polybag".downcase) && (quantity_in_case.to_i <= 1)
        prep_fee_total += POLYBAG_CHARGES * quantity_shipped
      end
      if sku&.prepinstruction.downcase.include? "Box".downcase
        prep_fee_total += BOX_CHARGES * quantity_shipped
      end
      if sku&.prepinstruction.downcase.include? "Taping".downcase
        prep_fee_total += TAPING_CHARGES * quantity_shipped
      end
    end
    if bundle_quantity > 1
      prep_fee_total += QUANTITY_IN_CASE_CHARGES * quantity_shipped
    end
    prep_fee_total
  end

  def item_cost
    return 0.0 if vendoritem.blank?
    quantity_shipped * bundle_quantity * cost
  end

  def related_model
    outbound_shipments.last || pending_po || vendoritem&.seller_sku
  end

  def bundle_quantity
    return 1 unless related_model
    [related_model.bundle_quantity.to_i, 1].max
  end

  def cost
    if outbound_shipments.present?
      outbound_shipments.sum(:cost)/outbound_shipments.sum(&:received_quantity)
    elsif pending_po
      pending_po.cost
    else
      0.0
    end
  end

  def vendoritem
    if outbound_shipment
      outbound_shipment.vendoritem
    elsif pending_po && pending_po.vendoritem.present?
      pending_po.vendoritem
    end
  end

  def outbound_shipment
    outbound_shipments.first
  end

  def item_name
    SellerSku.find_by(sku: seller_sku).try(:item_name).presence || "N/A"
  end

  def as_json(option={})
    super.except("created_at", "updated_at", "outbound_shipment_id").tap do |hash|
      hash[:inbound_shipment] = inbound_shipment.as_json(current_user: option[:current_user])
      hash[:quantity] = quantity_shipped
      hash[:quantity_in_case] = (quantity_in_case.zero? ? quantity_from_item : quantity_in_case)
      hash[:pack_count] = pack_count == 0 ? 1 : pack_count
      hash[:prep_instruction] = prep_instructions
      hash[:title] = title
      hash[:small_image] = vendoritem&.vendorasin&.small_image || item_sku&.vendorasin&.small_image
      hash[:cost_price] = cost_price
      hash[:asin] = vendoritem&.vendorasin&.asin || item_sku&.vendorasin&.asin
      hash[:fnsku] = item_sku&.fnsku
      next if vendoritem.nil?

      hash[:vendor_sku] = vendoritem&.vendorsku
      hash[:upc] = vendoritem&.upc
      hash[:cost_price] = cost
      hash[:total_price] = hash[:cost_price].to_f * quantity_shipped.to_f * bundle_quantity
      hash[:fnsku] = vendoritem.try(:seller_sku).try(:fnsku)
      hash[:asin] = vendoritem&.vendorasin&.asin
      hash[:pack_count] = bundle_quantity
    end
  end

  def title
    vendoritem&.vendorasin&.name || item_sku&.item_name
  end

  def cost_price
    cost.zero? ? item_sku&.cost : cost
  end

  def quantity_for_invoice
    quantity_shipped * bundle_quantity
  end

  def quantity_from_item
    bundle_quantity
  end

  def item_sku
    inbound_shipment&.user&.seller_skus&.find_by(sku: seller_sku)
  end

  def sync_internal_storage_quantity
    outbound_shipments.each do |work_order|
      if work_order.workable_type == 'LocationItem'
        workable = work_order.workable
        returned_quantity = work_order.in_shipment_quantity
        workable.staging_quantity = workable.staging_quantity + returned_quantity
        workable.sellable_quantity = workable.sellable_quantity + returned_quantity
        workable.save
      end
    end
  end

  def warehouse_address
    wo = outbound_shipments.where(workable_type: 'PendingPo').last
    return "N/A" if wo.nil?

    wo.workable.pending_po_index.warehouse_address
  end

  def bundle_quantity
    return 0 if outbound_shipments.blank?

    outbound_shipments.last.bundle_quantity
  end

  def prep_instructions
    item_sku&.prepinstruction.presence || vendoritem&.seller_sku&.prepinstruction
  end

  def package_weight
    if pending_po && pending_po.vendorasin && pending_po.vendorasin.packageweight
      pending_po.vendorasin.packageweight
    else
      sku = SellerSku.find_by(user_id: inbound_shipment.user_id, sku: seller_sku)
      sku&.vendorasin&.packageweight
    end
  end

  def asin
    if pending_po && pending_po.vendorasin && pending_po.vendorasin.asin
      pending_po&.vendorasin&.asin
    else
      sku = SellerSku.find_by(user_id: inbound_shipment.user_id, sku: seller_sku)
      sku&.vendorasin&.asin
    end
  end

  def calculate_remaining_quantity
    quantity_shipped - quantity_in_box
  end

  private

  def number_to_currency(str)
    ActionController::Base.helpers.number_to_currency(str, delimiter: "", unit: "").to_f
  end
end
