# == Schema Information
#
# Table name: financial_events
#
#  id               :integer          not null, primary key
#  amazon_order_id  :string(255)
#  amount_type      :string(255)
#  posted_date      :datetime
#  seller_sku_id    :integer
#  transaction_type :string(255)
#  quantity         :integer
#  amount           :float(24)
#  currency_code    :string(255)
#  created_at       :datetime         not null
#  updated_at       :datetime         not null
#  reconcile_status :string(255)      default("pending")
#
# Indexes
#
#  index_financial_events_on_seller_sku_id  (seller_sku_id)
#

class FinancialEvent < ApplicationRecord
  belongs_to :seller_sku
  scope :principal, ->             { where(amount_type:  "Principal") }
  scope :comission, ->             { where(amount_type:  "Commission") }
  scope :tax, ->                   { where(amount_type:  "Tax") }
  scope :shipping_charge, ->       { where(amount_type:  "ShippingCharge") }
  scope :shipping_charge_back, ->  { where(amount_type:  "ShippingChargeback") }
  scope :variable_closing_fee, ->  { where(amount_type:  "VariableClosingFee") }
  scope :refund_commission, ->     { where(amount_type:  "RefundCommission") }
  scope :shipping_tax, ->          { where(amount_type:  "ShippingTax") }
  scope :total_amount, ->          { where(amount_type:  "TotalAmount") }
  scope :gift_wrap, ->             { where(amount_type:  "GiftWrap") }
  scope :gift_wrap_tax, ->         { where(amount_type:  "GiftWrapTax") }
  scope :gift_wrap_charge_back, -> { where(amount_type:  "GiftwrapChargeback") }

  scope :fba_per_unit_fulfillment_fee, -> {
    where(amount_type:  "FBAPerUnitFulfillmentFee")
  }
  scope :market_place_facilitator, -> {
    where(amount_type:  "MarketplaceFacilitator")
  }
  scope :promotion_md_definition_value, -> {
    where(amount_type:  "PromotionMetaDataDefinitionValue")
  }
end
