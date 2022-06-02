# == Schema Information
#
# Table name: pos
#
#  id                    :integer          not null, primary key
#  order_quantity        :integer
#  vendoritem_id         :integer
#  created_at            :datetime         not null
#  updated_at            :datetime         not null
#  received_qty          :integer          default(0)
#  po_status_id          :integer          default(0)
#  location_item_id      :integer
#  bundle_quantity       :integer
#  case_quantity         :integer
#  sku_status            :string(255)
#  automatic_generated   :boolean          default(FALSE)
#  ship_fee              :float(24)        default(0.0)
#  list_price            :float(24)
#  feed_id               :integer
#  is_refresh_first_time :boolean          default(FALSE)
#
# Indexes
#
#  index_pos_on_feed_id           (feed_id)
#  index_pos_on_location_item_id  (location_item_id)
#  index_pos_on_po_status_id      (po_status_id)
#  index_pos_on_vendoritem_id     (vendoritem_id)
#

class Po < ApplicationRecord
  belongs_to :vendoritem
  belongs_to :location_item, optional: true
  belongs_to :vendorasin
  belongs_to :feed

  after_update :update_vendoritem_and_ssku

  scope :vendor_pos, -> {where(automatic_generated: false)}
  scope :auto_generated, -> {where(automatic_generated: true)}
  scope :with_feed, -> {where(feed_id: nil)}
  scope :not_refresh_first_time, -> {where(is_refresh_first_time: false)}

  def update_vendoritem_and_ssku
    if vendoritem && !(automatic_generated)
      vendoritem.update(packcount: bundle_quantity) if bundle_quantity_changed?
      vendoritem.update_seller_sku
    end
  end

  def order_cost
    [order_quantity.to_i, 1].max * vendoritem.cost
  end

  def order_profit
    ([order_quantity.to_i, 1].max / [vendoritem.packcount.to_i, 1].max) * vendoritem.profit
  end

  # def as_json(*)
  #   super.except("created_at", "updated_at").tap do |hash|
  #     hash["item_id"] = vendoritem.id
  #     hash["vendoritem"] = vendoritem
  #   end
  # end
  def as_json(attrs = {})
    days_of_sale = (attrs[:days_of_sale].presence || 30).to_i
    hash = {
      days_of_sale: days_of_sale,
      id: id,
      created_at: created_at.strftime("%B %d, %Y"),
      bundle_quantity: bundle_quantity,
      case_quantity: case_quantity,
      ship_fee: ship_fee,
      list_price: list_price,
      small_light: vendoritem.try(:seller_sku).try(:small_light).nil? ? false : vendoritem.try(:seller_sku).try(:small_light),
      variety_pack: vendoritem.try(:seller_sku).try(:variety_pack).nil? ? false : vendoritem.try(:seller_sku).try(:variety_pack),
      asin: vendoritem.vendorasin.asin,
      vendortitle: vendoritem.title,
      vendor: vendoritem.vendor.name,
      upc: vendoritem&.vendorasin&.upc,
      vendor_upc: vendoritem.upc,
      cost: vendoritem.cost,
      bundle_cost: bundle_cost,
      buyboxprice: vendoritem.vendorasin.buyboxprice,
      fbafee: vendoritem.vendorasin.fbafee,
      storagefee: vendoritem.vendorasin.month_wise_storage_fee,
      variableclosingfee: vendoritem.vendorasin.variableclosingfee,
      commissionpct: vendoritem.vendorasin.commissionpct,
      commissiionfee: vendoritem.vendorasin.commissiionfee,
      salespermonth: vendoritem.vendorasin.salespermonth,
      packagequantity: vendoritem.vendorasin.packagequantity,
      totaloffers: vendoritem.vendorasin.totaloffers,
      fbaoffers: vendoritem.vendorasin.fbaoffers,
      fbmoffers: vendoritem.vendorasin.fbmoffers,
      margin: vendoritem.margin,
      bundle_margin: bundle_margin,
      profit: vendoritem.profit - ship_fee_bundle_cost,
      bundle_profit: bundle_profit,
      packcount: vendoritem.packcount,
      packcost: vendoritem.packcost,
      vendorsku: vendoritem.vendorsku,
      salesrank: vendoritem.vendorasin.salesrank,
      product_groups_id: vendoritem.vendorasin.product_groups_id,
      item_id: vendoritem.id,
      order_quantity: order_quantity,
      order_cost: order_cost,
      received_qty: received_qty,
      sku: sku,
      sku_status: formatted_sku_status,
      vendorasin_id: vendoritem.vendorasin_id,
      size_tier: vendoritem.vendorasin.size_tier,
      location_item_id: location_item_id,
      prep_fee_estimate: vendoritem.prep_fee.to_f.round(2),
      suggested_order_quantity: ([vendoritem.seller_sku&.re_order_quantity(days_of_sale).to_i, 0].max  * vendoritem&.packcount.to_i),
      automatic_generated: automatic_generated,
      not_received: missing_quantity,
      seller_sku_id: vendoritem.try(:seller_sku).try(:id)
    }
    if attrs[:is_it_po_page]
      seller_sku = vendoritem&.seller_sku
      start_date = Date.current - days_of_sale.days
      end_date = Date.current
      days_of_data = seller_sku&.item_available_in_inventory_for(days_of_sale)
      days_of_data = 0 if days_of_data.to_i <= 0
      hash.merge!({sold_units: seller_sku&.quantity_sold_between(start_date, end_date),
        days_of_sale: days_of_data,
        fulfillable_quantity: seller_sku&.quantity_for_restocking,
        sales_velocity_for: seller_sku&.sales_velocity_for(days_of_sale).to_f.round(2)
      })
    else
      hash.merge!(seller_sku: seller_sku_json(90))
    end

  end

  def sku
    vendoritem.try(:seller_sku).try(:id).nil? ?  vendoritem.try(:pre_defined_sku) : vendoritem.try(:seller_sku).try(:sku)
  end

  def missing_quantity
    vendoritem.pending_pos.sum{|ppo| ppo.missing}
  end

  def self.profit(op, value)
    if op == '='
      where("(vendorasins.buyboxprice-cost*vendoritems.packcount-vendorasins.fbafee) = #{value}")
    elsif op == '<'

      where("(vendorasins.buyboxprice-cost*vendoritems.packcount-vendorasins.fbafee) < #{value}")
    end
  end

  def bundle_cost
    bundle_quantity.to_i * vendoritem.cost
  end

  def bundle_margin
    if vendoritem.vendorasin.nil? || vendoritem.vendorasin.buyboxprice.nil? || vendoritem.cost.nil? || vendoritem.vendorasin.fbafee.nil?
      return 0
    else
      return (bundle_profit / vendoritem.cost / bundle_quantity.to_i * 100).to_f.round(2)
    end
  end

  def bundle_profit
    ((vendoritem.vendorasin.buyboxprice.presence || list_price).to_f - vendoritem.cost.to_f * bundle_quantity.to_i - ship_fee_bundle_cost - vendoritem.vendorasin.try(:fbafee).to_f - bundle_prep_fee - vendoritem.vendorasin.try(:commissiionfee).to_f - vendoritem.current_storage_fee).to_f.round(2)
  end

  def ship_fee_bundle_cost
    ship_fee * [bundle_quantity.to_i, 1].max
  end

  def bundle_prep_fee
    fee = 0.0
    unless vendoritem.seller_sku.nil?
      unless vendoritem.seller_sku.prepinstruction.nil?
        if vendoritem.seller_sku.prepinstruction.downcase.include? "Labeling".downcase
          fee += LABELING_CHARGES
        end
        if vendoritem.seller_sku.prepinstruction.downcase.include? "Bubble".downcase
          fee += BUBBLE_CHARGES
        end
        if vendoritem.seller_sku.prepinstruction.downcase.include? "Polybag".downcase
          fee += POLYBAG_CHARGES
        end
        if vendoritem.seller_sku.prepinstruction.downcase.include? "Box".downcase
          fee += BOX_CHARGES
        end
        if vendoritem.seller_sku.prepinstruction.downcase.include? "Taping".downcase
          fee += TAPING_CHARGES
        end
        if bundle_quantity.to_i > 1
          fee += QUANTITY_IN_CASE_CHARGES
        end
      end
    end
    fee
  end

  def self.number_compare(op, value, field)
    if field == 'profit'
      where("(vendorasins.buyboxprice-cost*vendoritems.packcount-vendorasins.fbafee) #{op} #{value}")
    elsif field == 'margin'
      where("(vendorasins.buyboxprice-cost*vendoritems.packcount-vendorasins.fbafee)/cost/vendoritems.packcount*100 #{op} #{value}")
    else
      where("#{field} #{op} #{value}")
    end
  end

  def formatted_sku_status
    seller_sku = vendoritem.try(:seller_sku)
    if seller_sku&.id.nil?
      "TO BE CREATED"
    else
      seller_sku_status = vendoritem.try(:seller_sku).try(:sku_status)
      seller_sku_status.present? ? seller_sku_status : sku_status
    end
  end

  def seller_sku_json(days_of_sale = 90)
    start_date = Time.now - days_of_sale.days
    end_date =  Time.now
    vendoritem&.seller_sku&.as_json({days_of_sale: days_of_sale, start_date: start_date, end_date: end_date})
  end

  def order_bundles
    [(order_quantity.to_i / bundle_quantity.to_i), 1].max
  end
end
