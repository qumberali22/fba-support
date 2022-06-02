# frozen_string_literal: true

# == Schema Information
#
# Table name: seller_skus
#
#  id                                       :bigint           not null, primary key
#  sku                                      :string(255)
#  price                                    :decimal(64, 2)   default(0.0)
#  fnsku                                    :string(255)
#  inbound_destination                      :string(255)
#  prepinstruction                          :string(255)
#  age                                      :string(255)
#  age_0_90                                 :integer          default(0)
#  age_91_180                               :integer          default(0)
#  age_181_270                              :integer          default(0)
#  age_271_360                              :integer          default(0)
#  age_365_plus                             :integer          default(0)
#  snl                                      :boolean          default(FALSE)
#  last1daysales                            :integer          default(0)
#  last7daysales                            :integer          default(0)
#  last30daysales                           :integer          default(0)
#  last60daysales                           :integer          default(0)
#  last90daysales                           :integer          default(0)
#  last360daysales                          :integer          default(0)
#  item_quantity                            :integer          default(0)
#  inbound_quantity                         :integer          default(0)
#  reserved_quantity                        :integer          default(0)
#  reserved_fc_processing                   :integer          default(0)
#  reserved_fc_transfers                    :integer          default(0)
#  reserved_customerorders                  :integer          default(0)
#  instock_date                             :date
#  outstock_date                            :date
#  days_instock                             :integer
#  vendorasin_id                            :bigint
#  user_id                                  :integer
#  created_at                               :datetime         not null
#  updated_at                               :datetime         not null
#  item_name                                :text(65535)
#  item_description                         :text(65535)
#  open_date                                :date
#  image_url                                :string(255)
#  product_id_type                          :string(255)
#  item_note                                :text(65535)
#  item_condition                           :string(255)
#  fulfillment_channel                      :string(255)
#  listing_id                               :string(255)
#  is_invalid                               :boolean          default(FALSE), not null
#  bagger_number                            :integer          default(0)
#  sku_status                               :string(255)      default("")
#  expected_fullfillment_fee                :float(24)        default(0.0)
#  expected_order_handling_fee              :float(24)        default(0.0)
#  expected_pick_pack_fee                   :float(24)        default(0.0)
#  expected_referral_fee                    :float(24)        default(0.0)
#  expected_weight_handling_fee             :float(24)        default(0.0)
#  my_price                                 :float(24)        default(0.0)
#  status                                   :string(255)
#  total_fba_fee                            :float(24)        default(0.0)
#  cost                                     :float(24)        default(0.0)
#  profit                                   :float(24)        default(0.0)
#  margin                                   :float(24)        default(0.0)
#  min_price                                :float(24)        default(0.0)
#  max_price                                :float(24)        default(0.0)
#  vendor_id                                :integer
#  unsellable_quantity                      :integer          default(0)
#  sales_velocity_for_1_days                :float(24)        default(0.0)
#  sales_velocity_for_7_days                :float(24)        default(0.0)
#  sales_velocity_for_30_days               :float(24)        default(0.0)
#  sales_velocity_for_60_days               :float(24)        default(0.0)
#  sales_velocity_for_90_days               :float(24)        default(0.0)
#  sales_velocity_for_360_days              :float(24)        default(0.0)
#  re_order_amount_for_1_days               :integer          default(0)
#  re_order_amount_for_7_days               :integer          default(0)
#  re_order_amount_for_30_days              :integer          default(0)
#  re_order_amount_for_60_days              :integer          default(0)
#  re_order_amount_for_90_days              :integer          default(0)
#  re_order_amount_for_360_days             :integer          default(0)
#  item_available_in_inventory_for_1_days   :integer          default(0)
#  item_available_in_inventory_for_7_days   :integer          default(0)
#  item_available_in_inventory_for_30_days  :integer          default(0)
#  item_available_in_inventory_for_60_days  :integer          default(0)
#  item_available_in_inventory_for_90_days  :integer          default(0)
#  item_available_in_inventory_for_360_days :integer          default(0)
#  stock_days_remaining_for_1_days          :integer          default(0)
#  stock_days_remaining_for_7_days          :integer          default(0)
#  stock_days_remaining_for_30_days         :integer          default(0)
#  stock_days_remaining_for_60_days         :integer          default(0)
#  stock_days_remaining_for_90_days         :integer          default(0)
#  stock_days_remaining_for_360_days        :integer          default(0)
#  excess_units_for_1_days                  :integer          default(0)
#  excess_units_for_7_days                  :integer          default(0)
#  excess_units_for_30_days                 :integer          default(0)
#  excess_units_for_60_days                 :integer          default(0)
#  excess_units_for_90_days                 :integer          default(0)
#  excess_units_for_360_days                :integer          default(0)
#  final_fullfillable_quantity              :integer          default(0)
#  pack_count                               :integer          default(1)
#  skip_from_calculation                    :boolean          default(FALSE)
#  stranded                                 :boolean          default(FALSE)
#  ship_fee                                 :float(24)        default(0.0)
#  quanity_to_be_expired_in_month           :integer
#  stranded_reason                          :string(255)
#  last_refresh_date_for_status             :datetime
#  researching_quantity                     :integer          default(0)
#  prep_fee                                 :float(24)
#  marketplace_id                           :string(255)
#  restock_status                           :boolean
#  inbound_receiving_quantity               :integer
#  inbound_shipped_quantity                 :integer
#  inbound_working_quantity                 :integer
#  total_quantity                           :integer
#
# Indexes
#
#  index_seller_skus_on_cost             (cost)
#  index_seller_skus_on_margin           (margin)
#  index_seller_skus_on_profit           (profit)
#  index_seller_skus_on_sku              (sku)
#  index_seller_skus_on_status           (status)
#  index_seller_skus_on_user_id          (user_id)
#  index_seller_skus_on_user_id_and_sku  (user_id,sku) UNIQUE
#  index_seller_skus_on_vendorasin_id    (vendorasin_id)
#

class SellerSku < ApplicationRecord
  # default_scope { where(marketplace_id: "ATVPDKIKX0DER") }
  belongs_to  :user
  belongs_to  :vendorasin
  belongs_to  :recent_vendor, foreign_key: :vendor_id, class_name: 'Vendor'
  has_many    :vendoritems
  has_many    :pending_pos, through: :vendoritems
  has_many    :work_orders, class_name: 'OutboundShipment', through: :vendoritems
  has_many    :mws_order_items
  # , foreign_key: :sku, primary_key: :sku
  has_many    :inventory_histories, dependent: :destroy
  has_many    :financial_events
  has_many    :fba_removal_shipments
  has_many    :financials_data
  has_many    :inbound_shipment_items

  VALID_DAYS = [1, 7, 30, 60, 90, 360].freeze
  CONDITIONS = { '1' => 'UsedLikeNew', '2' => 'UsedVeryGood', '3' => 'UsedGood', '4' => 'UsedAcceptable',
                 '5' => 'CollectibleLikeNew', '6' => 'CollectibleVeryGood', '7' => 'CollectibleGood',
                 '8' => 'CollectibleAcceptable', '9' => 'UsedRefurbished', '10' => 'Refurbished',
                 '11' => 'New' }.freeze

  scope :valid, -> { where(status: %w[Active Inactive]) }
  scope :allowed_for_profit, -> { where(skip_from_calculation: false) }
  scope :skip_for_profit, -> { where(skip_from_calculation: true) }

  scope :fulfilled_by_merchant, -> { where.not(fulfillment_channel: "AMAZON_NA") }
  scope :fulfilled_by_amazon, -> { where(fulfillment_channel: "AMAZON_NA") }

  after_save :update_filterable_data
  after_update :update_sibling_skus, if: :pack_count_changed?
  after_save :call_repricer_api, if: :cost_changed?

  before_update :add_prep_fee, if: :prepinstruction_changed?

  def add_prep_fee
    fee = 0.0
    unless prepinstruction.nil?
      fee += LABELING_CHARGES if prepinstruction.downcase.include? "Labeling".downcase
      fee += BUBBLE_CHARGES if prepinstruction.downcase.include? "Bubble".downcase
      fee += POLYBAG_CHARGES if prepinstruction.downcase.include? "Polybag".downcase and pack_count.to_i <= 1
      fee += BOX_CHARGES if prepinstruction.downcase.include? "Box".downcase
      fee += TAPING_CHARGES if prepinstruction.downcase.include? "Taping".downcase
      fee += QUANTITY_IN_CASE_CHARGES if pack_count > 1
    end
    update_columns(prep_fee: fee)
  end

  def update_sibling_skus
    vendorasin.update_bundle_quantity_to_roots(pack_count, user_id) if vendorasin
  end

  def update_vendoritems_pos_and_pending_pos
    vendoritems.update_all(packcount: pack_count)
    Po.where(vendoritem_id: vendoritems.pluck(:id)).update_all(bundle_quantity: pack_count)
    PendingPo.where(vendoritem_id: vendoritems.pluck(:id)).update_all(bundle_quantity: pack_count)
    ShipmentInvoiceItem.joins(:shipment_invoice,:inbound_shipment_item).where("shipment_invoices.approval_date IS NULL AND shipment_invoices.paid_date IS NULL AND inbound_shipment_items.seller_sku = ?", sku).update_all(quantity_in_case: bundle_quantity)
  end

  def vendor_upcs
    vendoritems.where.not(vendoritems: { upc: [nil, ""] }).pluck(:upc).uniq.join(", ")
  end

  def vendor_skus
    vendoritems.where.not(vendoritems: { vendorsku: [nil, ""] }).pluck(:vendorsku).uniq.join(", ")
  end

  # has_and_belongs_to_many :vendoritems, association_foreign_key: 'vendorasin_id', join_table: 'vendorasins'
  # has_many    :vendoritems, -> { joins(:vendors).where('vendors.user_id = ?', 2 )}, through: :vendorasin

  # def vendoritems
  #     user.vendoritems.where('vendorasin_id =?', vendorasin.id)
  #     # vendorasin.vendorasins
  # end

  # def as_json(options={})
  # {
  #     id: id,
  #     sku: sku,
  #     price: price,
  #     item_quantity: item_quantity,
  #     inbound_quantity: inbound_quantity,
  #     reserved_quantity: reserved_quantity,
  #     last1daysales: last1daysales,
  #     last30daysales: last30daysales,
  #     last60daysales: last60daysales,
  #     last90daysales: last90daysales,
  #     last360daysales: last360daysales,
  #     asin: vendorasin.asin,
  #     amazon_selling: vendorasin.amazon_selling,
  #     item_name: item_name || vendorasin.name,
  #     bbs: bbs,
  #     vendorasin_id: vendorasin_id,
  #     prepinstruction: prepinstruction,
  # }
  # end

  def as_json(attrs = {})
    days_for_data = attrs[:days_of_sale].presence || 30
    start_date = attrs[:start_date].presence || DateTime.now - 30.days
    end_date = attrs[:end_date].presence || DateTime.now

    financial_events_stats = attrs[:financials_events_stats]&.find { |stats| stats.seller_sku_id == id }
    inventory_history_stats = attrs[:inventory_history_stats]&.find { |stats| stats.seller_sku_id == id }

    memorize_financial_events_stats(financial_events_stats, start_date: start_date, end_date: end_date)
    memorize_inventory_history_stats(inventory_history_stats)

    super.tap do |hash|
      add_json_attributes!(hash, days_for_data: days_for_data, start_date: start_date,
                          end_date: end_date,
                          items_sold_between_value: @quantity_sold_between&.fetch("#{start_date}_#{end_date}", nil),
                          ids: attrs[:ids] || [], not_required_for_sales_report: attrs[:not_required_for_sales_report])
    end
  end

  def total_amazon_fee(start_date, end_date)
    @total_amazon_fee ||= {}
    @total_amazon_fee["#{start_date}_#{end_date}"] ||=
      financial_events.with_orders.where.not(transaction_type: 'RefundEventList')
                      .where(FiltersService.purchase_date_query_string_for_events(start_date, end_date))
                      .total_amount_for_financials.sum(:amount)
  end

  def others_amazon_financials(start_date, end_date)
    @others_amazon_financials ||= {}
    @others_amazon_financials["#{start_date}_#{end_date}"] ||=
      financial_events.with_orders.where.not(transaction_type: 'RefundEventList')
                      .where(FiltersService.purchase_date_query_string_for_events(start_date, end_date))
                      .others_for_financials.sum(:amount)
  end

  def amazon_promotions(start_date, end_date)
    @amazon_promotions ||= {}
    @amazon_promotions["#{start_date}_#{end_date}"] ||=
      financial_events.with_orders.where.not(transaction_type: 'RefundEventList')
                      .where(FiltersService.purchase_date_query_string_for_events(start_date, end_date))
                      .promotional_for_financials.sum(:amount)
  end

  def total_amazon_fee_refund(start_date, end_date)
    @total_amazon_fee_refund ||= {}
    @total_amazon_fee_refund["#{start_date}_#{end_date}"] ||=
      financial_events.with_orders.where(transaction_type: 'RefundEventList')
                      .where(FiltersService.purchase_date_query_string_for_events(start_date, end_date))
                      .total_amount_for_financials.sum(:amount)
  end

  def others_amazon_financials_refund(start_date, end_date)
    @others_amazon_financials_refund ||= {}
    @others_amazon_financials_refund["#{start_date}_#{end_date}"] ||=
      financial_events.with_orders.where(transaction_type: 'RefundEventList')
                      .where(FiltersService.purchase_date_query_string_for_events(start_date, end_date))
                      .others_for_financials.sum(:amount)
  end

  def amazon_promotions_refund(start_date, end_date)
    @amazon_promotions_refund ||= {}
    @amazon_promotions_refund["#{start_date}_#{end_date}"] ||=
      financial_events.with_orders.where(transaction_type: 'RefundEventList')
                      .where(FiltersService.purchase_date_query_string_for_events(start_date, end_date))
                      .promotional_for_financials.sum(:amount)
  end

  def related_vendor_items
    vendoritems.joins(:vendor).where(vendors: { user_id: user_id })
  end

  def total_vendoritems
    @total_vendoritems ||= vendoritems.count
  end

  def already_ordered_amount
    return 0 if total_vendoritems.zero?

    @already_ordered_amount ||= Po.where(vendoritem_id: vendoritems.ids).sum(:order_quantity)
  end

  def is_type_of_prep(type)
    return '' if prepinstruction.nil? || prepinstruction.downcase.exclude?(type.downcase)

    'Yes'
  end

  def needed_refresh_prep
    prepinstruction.nil?
  end

  def bbs
    return 'N/A' unless vendorasin

    if vendorasin.amazon_selling
      'AMZ'
    elsif vendorasin.fbaoffers.to_i.positive?
      'FBA'
    else
      'FBM'
    end
  end

  def self.bbs_search(bbs)
    if bbs == 'AMZ'
      joins(:vendorasin).where('vendorasins.amazon_selling = true')
    elsif bbs == 'FBA'
      joins(:vendorasin).where('vendorasins.amazon_selling = false and vendorasins.fbaoffers > 0')
    else
      joins(:vendorasin).where('vendorasins.amazon_selling = false and vendorasins.fbaoffers = 0 and vendorasins.fbmoffers > 0')
    end
  end

  def is_valid_fnsku
    vendorasin.asin != fnsku
  end

  def sales_velocity_for(days = 30)
    @sales_velocity_for_hash ||= {}
    return @sales_velocity_for_hash[days] if @sales_velocity_for_hash[days].present?

    return 0.0 if (days - (days - item_available_in_inventory_for(days))) == 0

    velocity = quantity_sold_between(Time.now - days.day, Time.now).to_f / (days - (days - item_available_in_inventory_for(days)))
    @sales_velocity_for_hash[days] = velocity.to_f.nan? || velocity.infinite? ? 0.0 : velocity
  end

  def formatted_sales_velocity(days = 30)
    current_sales_velocity = sales_velocity_for days
    current_sales_velocity.to_f.nan? || current_sales_velocity.infinite? ? 0 : current_sales_velocity
  end

  def re_order_quantity_for(days = 30)
    ((sales_velocity_for days).to_f * days) - quantity_for_restocking
  end

  def item_available_in_inventory_for(days = 30)
    @item_available_in_inventory_for_hash ||= {}
    return @item_available_in_inventory_for_hash[days] if !(@item_available_in_inventory_for_hash[days]).to_i.zero?

    @item_available_in_inventory_for_hash[days] = days - inventory_histories.without_stock.within_days(days).order('DATE(created_at)').group('DATE(created_at)').count.count
  end

  def re_order_amount(days = 30)
    re_order_amount = re_order_quantity_for days
    re_order_amount.to_f.nan? || re_order_amount.infinite? ? 0 : re_order_amount.to_i
  end

  def estimated_profit_for(days = 30)
    (sales_velocity_for(days).to_f * days * buy_box_profit).round(2) rescue 0.0
  end

  def break_even
    pack_cost.to_f + gross_fba_fee
  end

  def net
    price.to_f - pack_cost.to_f - gross_fba_fee
  end

  def gross_fba_fee
    vendorasin.try(:fbafee).to_f + vendorasin&.month_wise_storage_fee.to_f + vendorasin&.current_commissiionfee(price.to_f).to_f
  end

  def lowest_offer_price
    vendorasin&.asin_sellers.first&.listing_price.to_f rescue 0.0
  end

  def re_order_quantity(days = 30)
    re_order_amount(days)# - already_ordered_amount
  end

  def re_order_quantity_for_po(days = 30)
    re_order_amount(days) - already_ordered_amount
  end

  def excess_units(days = 30)
    re_order_quantity(days) < 0 ? -re_order_quantity(days) : 0
  end

  def stock_days_remaining(days = 30)
    return 0 if sales_velocity_for(days) == 0

    sdr = (quantity_for_restocking / sales_velocity_for(days))
    sdr.to_f.nan? || sdr.infinite? ? 0 : sdr.to_i
  end

  def formatted_condition
    return unless item_condition.present?

    CONDITIONS[item_condition]
  end

    def sale_price_profit(start_date = nil, end_date = nil, prep_fee = nil)
      if start_date.present? && end_date.present?
        sold_amount_between(start_date, end_date).to_f - pack_cost_of_sales(start_date, end_date).to_f - prep_fee.to_f + total_amazon_fee(start_date, end_date).to_f  + amazon_promotions(start_date, end_date).to_f + others_amazon_financials(start_date, end_date).to_f
      else
        price.to_f - pack_cost.to_f - gross_fba_fee.to_f
      end
    end

  def pack_sale_price_profit(start_date = nil, end_date = nil)
    if start_date.present? && end_date.present?
      sold_amount_between(start_date, end_date) - pack_cost_of_sales(start_date, end_date) - total_amazon_fee(start_date, end_date).abs - amazon_promotions(start_date, end_date).abs - others_amazon_financials(start_date, end_date).abs
    else
      price.to_f - pack_cost.to_f - total_fba_fee.to_f
    end
  end

  def buy_box_profit
    vendorasin.try(:buyboxprice).to_f - pack_cost.to_f - gross_fba_fee.to_f
  end

  def quantity_for_restocking
    @quantity_for_restocking ||= fulfillment_channel == 'DEFAULT' ? item_quantity : final_fullfillable_quantity.to_i
  end

  def quantity_in_inventory_history
    inventory_history = inventory_histories.last
    final_fullfillable_quantity.to_i + inventory_history&.unsellable_quantity.to_i + reserved_quantity.to_i
  end

  def quantity_in_inventory
    @quantity_for_restocking ||= fulfillment_channel == 'DEFAULT' ? item_quantity : quantity_in_inventory_history
  end

  def sellable_cost
    quantity_for_restocking * pack_count * cost.to_f
  end

  def inventory_cost
    quantity_in_inventory * pack_count * cost.to_f
  end

  def inventory_price
    quantity_in_inventory * price.to_f
  end

  def update_filterable_data
    update_columns(sales_velocity_for_1_days: sales_velocity_for(1),
                   sales_velocity_for_7_days: sales_velocity_for(7),
                   sales_velocity_for_30_days: sales_velocity_for(30),
                   sales_velocity_for_60_days: sales_velocity_for(60),
                   sales_velocity_for_90_days: sales_velocity_for(90),
                   sales_velocity_for_360_days: sales_velocity_for(360),

                   re_order_amount_for_1_days: [re_order_quantity(1), 0].max,
                   re_order_amount_for_7_days: [re_order_quantity(7), 0].max,
                   re_order_amount_for_30_days: [re_order_quantity(30), 0].max,
                   re_order_amount_for_60_days: [re_order_quantity(60), 0].max,
                   re_order_amount_for_90_days: [re_order_quantity(90), 0].max,
                   re_order_amount_for_360_days: [re_order_quantity(360), 0].max,

                   item_available_in_inventory_for_1_days: item_available_in_inventory_for(1),
                   item_available_in_inventory_for_7_days: item_available_in_inventory_for(7),
                   item_available_in_inventory_for_30_days: item_available_in_inventory_for(30),
                   item_available_in_inventory_for_60_days: item_available_in_inventory_for(60),
                   item_available_in_inventory_for_90_days: item_available_in_inventory_for(90),
                   item_available_in_inventory_for_360_days: item_available_in_inventory_for(360),

                   stock_days_remaining_for_1_days: stock_days_remaining(1),
                   stock_days_remaining_for_7_days: stock_days_remaining(7),
                   stock_days_remaining_for_30_days: stock_days_remaining(30),
                   stock_days_remaining_for_60_days: stock_days_remaining(60),
                   stock_days_remaining_for_90_days: stock_days_remaining(90),
                   stock_days_remaining_for_360_days: stock_days_remaining(360),

                   excess_units_for_1_days: excess_units(1),
                   excess_units_for_7_days: excess_units(7),
                   excess_units_for_30_days: excess_units(30),
                   excess_units_for_60_days: excess_units(60),
                   excess_units_for_90_days: excess_units(90),
                   excess_units_for_360_days: excess_units(360),

                   final_fullfillable_quantity: quantity_for_restocking)
  end

  def total_amount_for(type, days)
    send(type) * days
  end

  def total_cost
    cost * item_quantity
  end

  def self.sold_between(start_date = (DateTime.now - 1.month), end_date = DateTime.now)
    joins(:financial_events).where.not(transaction_type: 'RefundEventList').where(FiltersService.purchase_date_query_string_for_events(start_date, end_date)).uniq
  end

  def items_sold_between(start_date = (DateTime.now - 1.month), end_date = DateTime.now)
    financial_events.principal.where(FiltersService.purchase_date_query_string_for_events(start_date, end_date))
  end

  def refunds_between(start_date = (DateTime.now - 1.month), end_date = DateTime.now)
    financial_events.refund_principal.where(FiltersService.purchase_date_query_string_for_events(start_date, end_date))
  end

  def quantity_sold_between(start_date = (DateTime.now - 1.month), end_date = DateTime.now)
    @quantity_sold_between ||= {}
    @quantity_sold_between["#{start_date}_#{end_date}"] ||= items_sold_between(start_date, end_date).sum('quantity')
  end

  def quantity_sold_between_refund(start_date = (DateTime.now - 1.month), end_date = DateTime.now)
    @quantity_sold_between_refund ||= {}
    @quantity_sold_between_refund["#{start_date}_#{end_date}"] ||= refunds_between(start_date, end_date).sum('quantity')
  end

  def self.total_sales_amount
    sum('mws_order_items.item_price').to_f
  end

  def self.sold_items_cost
    sum('mws_order_items.quantity * cost * pack_count')
  end

  def cost_of_sales(start_date = (DateTime.now - 1.month), end_date = DateTime.now)
    quantity_sold = quantity_sold_between(start_date, end_date)
    (cost * quantity_sold).round(2)
  end

  def pack_cost_of_sales(start_date = (DateTime.now - 1.month), end_date = DateTime.now)
    quantity_sold = quantity_sold_between(start_date, end_date)
    (pack_cost * quantity_sold).round(2)
  end

  def total_refund_cost(start_date, end_date)
    (quantity_sold_between_refund(start_date, end_date) * pack_cost).round(2)
  end

  def sold_amount_between(start_date = (DateTime.now - 1.month), end_date = DateTime.now)
    @sold_amount_between ||= {}
    @sold_amount_between["#{start_date}_#{end_date}"] ||= items_sold_between(start_date, end_date).sum('amount')
  end

  def sold_amount_between_refund(start_date = (DateTime.now - 1.month), end_date = DateTime.now)
    @sold_amount_between_refund ||= {}
    @sold_amount_between_refund["#{start_date}_#{end_date}"] ||= refunds_between(start_date, end_date).sum('amount')
  end

  def memorize_inventory_history_stats(inventory_history_stats)
    @item_available_in_inventory_for_hash = {
      1 => inventory_history_stats.try(:count_for_1_day) || 0,
      7 => inventory_history_stats.try(:count_for_7_days) || 0,
      30 => inventory_history_stats.try(:count_for_30_days) || 0,
      60 => inventory_history_stats.try(:count_for_60_days) || 0,
      90 => inventory_history_stats.try(:count_for_90_days) || 0,
      360 => inventory_history_stats.try(:count_for_360_days) || 0
    }
  end

  def set_fnsku
    return fnsku if fnsku.present?
    client = MWS.fulfillment_inventory(
      merchant_id: user.try(:seller_id).try(:presence).to_s.upcase,
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'],
      marketplace: ENV['MARKETPLACE_ID'],
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: user.try(:mws_access_token).try(:presence))
    response = client.list_inventory_supply({seller_skus: [sku]}).parse
    fnsku = response["InventorySupplyList"]["member"]["FNSKU"] rescue nil
    update(fnsku: fnsku)
  end

  def pack_cost
    (cost.to_f * pack_count.to_f)
  end

  def bundle_quantity
    pack_count
  end

  def margin
    if vendorasin.nil? || vendorasin.buyboxprice.nil? || cost.nil? || vendorasin.fbafee.nil?
      return 0
    else
      return (sale_price_profit / pack_cost * 100).to_f.round(2)
    end
  end

  def prep_fee
    fee = 0.0
    unless prepinstruction.nil?
      if prepinstruction.downcase.include? "Labeling".downcase
        fee += LABELING_CHARGES
      end
      if prepinstruction.downcase.include? "Bubble".downcase
        fee += BUBBLE_CHARGES
      end
      if prepinstruction.downcase.include? "Polybag".downcase and pack_count.to_i <= 1
        fee += POLYBAG_CHARGES
      end
      if prepinstruction.downcase.include? "Box".downcase
        fee += BOX_CHARGES
      end
      if prepinstruction.downcase.include? "Taping".downcase
        fee += TAPING_CHARGES
      end
      if pack_count.to_i > 1
        fee += QUANTITY_IN_CASE_CHARGES
      end
    end
    fee
  end

  def additional_fee(total_quantity)
    work_orders_quantity = work_orders.with_shipment.sum(&:received_quantity)
    prep_fee.to_f * (total_quantity >= work_orders_quantity ? work_orders_quantity : total_quantity)
  end

  def sku_status
    current_status = super
    gating_code = current_status.gsub("This operation may be partially successful, Please check the status. ", "").split("with reason").last
    gating_code = "ITEM GATED" if gating_code.blank?

    if gating_code.include?("GL_EXCLUDED_FROM_FULFILLMENT")
      gating_code = "Amazon Blocked SKU because ASIN is not medical, household, or high demand "
    elsif gating_code.include?("STRANDED")
      gating_code = "Item is Stranded"
    elsif gating_code.include?("NOT_IN_PRODUCT_CATALOG")
      gating_code = "Product not exist in Catalog!"
    elsif gating_code.include?("ITEM_EXCLUDED_FROM_COMMINGLING_FOR_EXISTING_MAP")
      gating_code = "Item not eligible for Stickerless Commingled Inventory"
    elsif gating_code.include?("ITEM_WITH_NO_VALID_FC")
      gating_code = "Item has no eligible Fulfillment Center, so you cannot send it to FBA."
    elsif gating_code.include?("NO_EXTERNAL_IDENTIFIER_FOR_EXISTING_MAP")
      gating_code = "Product is missing the UPC on Seller Central."
    elsif gating_code.include?("UNKNOWN_SKU")
      gating_code = "This SKU is currently not in your FBA Catalog. Please try confirming again!"
    elsif gating_code.include?("OVER_ASIN_GUIDANCE")
      gating_code = "You are already at the maximum inventory allowed for this product, due to capacity or other restrictions.!"
    elsif gating_code.include?("EXTERNAL_ID_MAPS_MULTIPLE_IAIDS_FOR_EXISTING_MAP")
      gating_code = "The item has a new FNSKU and can longer be posted under the existing one."
    elsif gating_code.include?("AndonCordManager")
      gating_code = "Your shipping capabilities have been blocked from within SellerCentral. Please login to sellercentral.amazon.com and go to inbound performance notifications to acknowledge and remove the block."
    end
    gating_code = stranded_reason if stranded

    gating_code
  end

  def call_repricer_api
    return if cost <= 0
    begin
      url = ACTION_URL_FOR_REPRICER  + "sync-updated-cost-price/" + user.id.to_s
      body = {
        sellerSku: sku,
        costPrice: cost,
        bundleQuantity: pack_count
      }

      response = HTTParty.patch(url, body: body.to_json)
    rescue => e
      ExceptionNotifier.notify_exception(
        e,
        data: { user_id: user.id, seller_sku: sku, error: "Error in Repricer #{e}"}
      )
    end
  end

  def process_work_orders(w_orders)
    w_orders = w_orders.order("created_at asc")
    products = []
    first_received_date = w_orders.pluck(:created_at).first
    mws_order_items = user.mws_orders.joins(mws_order_items: :seller_sku).where(FiltersService.purchase_date_query_string(first_received_date, Time.now)).valid.where(sales_channel: "Amazon.com").where(mws_order_items: {seller_sku_id: id})
    units_sold = mws_order_items.sum("mws_order_items.quantity")
    w_orders.each do |work_order|
      pending_po = work_order.workable
      if units_sold < 0
        units_by_worker_order = 0
      else
        units_by_worker_order = (units_sold > work_order.in_shipment_quantity.to_i) ? work_order.in_shipment_quantity : units_sold
        units_sold -= work_order.in_shipment_quantity.to_i
      end
      po_name = pending_po.pending_po_index.po_code || pending_po.pending_po_index.po_name
      products << {date: work_order.created_at, po_name: po_name, received: work_order.received_quantity, ordererd: pending_po.order_quantity, shipped: work_order.in_shipment_quantity, reimbursed: pending_po.reimbursed, sold: units_by_worker_order, expiry_date: work_order.expired_date}
    end
    products
  end

  def total_pack_cost(items_sold_between_value, start_date, end_date)
    if fulfillment_channel == "AMAZON_NA"
      (items_sold_between_value || items_sold_between(start_date, end_date).sum('quantity')) * pack_cost
    else
      merchant_pack_cost(start_date, end_date)
    end
  end

  def merchant_pack_cost(start_date = (DateTime.now - 1.month), end_date = DateTime.now)
    f_events = financial_events.principal.where(FiltersService.purchase_date_query_string_for_events(start_date, end_date))
    amazon_order_ids = f_events.map(&:amazon_order_id)
    mws_order_items = MwsOrderItem.joins(:mws_order).where(sku: sku).where(mws_orders: {amazon_order_id: amazon_order_ids, user_id: user.id})
    cost = 0
    mws_order_items.each do |mws_order_item|
      cost += f_events.find{|f_event| f_event.amazon_order_id == mws_order_item.mws_order.amazon_order_id}.quantity.to_i * mws_order_item.retailer_purchase_cost.to_f * pack_count
    end
    cost
  end

  def return_on_investment(start_date = nil, end_date = nil)
    (sale_price_profit(start_date, end_date)) #/ pack_cost_of_sales(start_date, end_date)) * 100
  end

  def percentage_profit(start_date = nil, end_date = nil)
    (sale_price_profit(start_date, end_date)) #/ sold_amount_between(start_date, end_date)) * 100
  end

  def total_profit(start_date = nil, end_date = nil)
    sale_price_profit(start_date, end_date)
  end

  def sold_units(start_date = nil, end_date = nil)
    quantity_sold_between(start_date, end_date)
  end

  private

  def memorize_financial_events_stats(financial_events_stats, start_date:, end_date:)
    return unless financial_events_stats

    @total_amazon_fee = { "#{start_date}_#{end_date}" => financial_events_stats.amazon_fee_sum }
    @others_amazon_financials = { "#{start_date}_#{end_date}" => financial_events_stats.amazon_financials_sum }
    @amazon_promotions = { "#{start_date}_#{end_date}" => financial_events_stats.amazon_promotions_sum }
    @sold_amount_between = { "#{start_date}_#{end_date}" => financial_events_stats.principal_amount_sum }
    @quantity_sold_between = { "#{start_date}_#{end_date}" => financial_events_stats.principal_quantity_sum }

    @total_amazon_fee_refund = { "#{start_date}_#{end_date}" => financial_events_stats.amazon_fee_sum_refund }
    @others_amazon_financials_refund = { "#{start_date}_#{end_date}" => financial_events_stats.amazon_financials_sum_refund }
    @amazon_promotions_refund = { "#{start_date}_#{end_date}" => financial_events_stats.amazon_promotions_sum_refund }
    @quantity_sold_between_refund = { "#{start_date}_#{end_date}" => financial_events_stats.total_refund_units_sum }
    @sold_amount_between_refund = { "#{start_date}_#{end_date}" => financial_events_stats.total_refund_sale_sum }

  end

  def add_json_attributes!(hash, days_for_data:, start_date:, end_date:, items_sold_between_value: nil, ids:, not_required_for_sales_report: false)
    total_sold_units = quantity_sold_between(start_date, end_date)
    total_prep_fee = additional_fee(total_sold_units)
    date_range_sale_price_profit = sale_price_profit(start_date, end_date, total_prep_fee)
    hash.merge!(
      'asin' => vendorasin.try(:asin),
      'fulfillable_quantity' => quantity_for_restocking,
      'sold_units' => total_sold_units,
      'total_cost' => total_pack_cost(items_sold_between_value, start_date, end_date),
      'sold_amount_for_sales' => sold_amount_between(start_date, end_date),
      'total_fees' => total_amazon_fee(start_date, end_date),
      'others' => others_amazon_financials(start_date, end_date),
      'promotions' => amazon_promotions(start_date, end_date),
      'return_on_investment' => ((date_range_sale_price_profit / pack_cost_of_sales(start_date, end_date)) * 100).nan? ? 0 : ((date_range_sale_price_profit / pack_cost_of_sales(start_date, end_date)) * 100),
      'total_profit' => date_range_sale_price_profit,
      'percentage_profit' => ((date_range_sale_price_profit / sold_amount_between(start_date, end_date)) * 100).nan? ? 0 : ((date_range_sale_price_profit / sold_amount_between(start_date, end_date)) * 100),
      'additional_fee' => total_prep_fee
    )
    return if not_required_for_sales_report

    saturation, saturation_beta = vendorasin&.saturation(ids)
    hash.merge!(
      'small_light' => (self.try(:small_light).nil? ? false : self.try(:small_light)),
      'variety_pack' => (self.try(:variety_pack).nil? ? false : self.try(:variety_pack)),
      'amazon_selling' => vendorasin.try(:amazon_selling),
      'item_name' => item_name || vendorasin.try(:name),
      'labeling' => is_type_of_prep('labeling'),
      'bubble' => is_type_of_prep('Bubble'),
      'polybag' => is_type_of_prep('Polybag'),
      'bundle' => is_type_of_prep('Bundle'),
      'box' => is_type_of_prep('Box'),
      'bbs' => bbs,
      'days_of_sale' => item_available_in_inventory_for(days_for_data),
      'sales_velocity_for' => sales_velocity_for(days_for_data).to_f.round(2),
      'reorder_quantity' => restock_status ? [re_order_quantity(days_for_data), 0].max : nil,
      'already_ordered_amount' => already_ordered_amount,
      'buy_box_price' => vendorasin.try(:buyboxprice),
      'lowest_fba_offer' => vendorasin.try(:lowestfbaoffer),
      'lowest_fbm_offer' => vendorasin.try(:lowestfbmoffer),
      'sales_rank' => vendorasin.try(:salesrank),
      'small_image' => vendorasin.try(:small_image),
      'estimated_profit_for_1_days' => estimated_profit_for(1),
      'estimated_profit_for_7_days' => estimated_profit_for(7),
      'estimated_profit_for_30_days' => estimated_profit_for(30),
      'estimated_profit_for_60_days' => estimated_profit_for(60),
      'expected_fullfillment_fee' => expected_fullfillment_fee,
      'expected_order_handling_fee' => expected_order_handling_fee,
      'expected_weight_handling_fee' => expected_weight_handling_fee,
      'expected_pick_pack_fee' => expected_pick_pack_fee,
      'expected_referral_fee' => expected_referral_fee,
      'break_even' => break_even.round(2),
      'net' => net.round(2),
      'lowest_offer_price' => lowest_offer_price.round(2),
      'excess_units' => excess_units(days_for_data),
      'stock_days_remaining' => stock_days_remaining(days_for_data),
      'list_price' => price,
      'my_price' => my_price,
      'formatted_condition' => formatted_condition,
      'recent_vendor' => recent_vendor,
      'buy_box_profit' => buy_box_profit.to_f,
      'sale_price_profit' => sale_price_profit.to_f,
      'pack_sale_price_profit' => pack_sale_price_profit.to_f,
      'cost_of_sales' => pack_cost_of_sales(start_date, end_date),
      'refund_units' => quantity_sold_between_refund(start_date, end_date),
      'refund_sales' => sold_amount_between_refund(start_date, end_date),
      'total_refund_cost' => total_refund_cost(start_date, end_date),
      'bundle_cost' => pack_cost,
      "last1daysales" => quantity_sold_between(Time.now - 1.day, Time.now),
      "last7daysales" => quantity_sold_between(Time.now - 7.days, Time.now),
      "last30daysales" => quantity_sold_between(Time.now - 30.days, Time.now),
      "last60daysales" => quantity_sold_between(Time.now - 60.days, Time.now),
      "last90daysales" => quantity_sold_between(Time.now - 90.days, Time.now),
      "last360daysales" => quantity_sold_between(Time.now - 360.days, Time.now),
      "sku_status" => sku_status,
      're_order_quantity_in_units' => ([re_order_quantity(days_for_data), 0].max * pack_count.to_i),
      "saturation" => saturation,
      "saturation_beta" => saturation_beta,
      "user" => user
    )
  end

  def units_sold_between(start_date, end_date)
    quantity_sold_between(start_date, end_date) * pack_count
  end

end
