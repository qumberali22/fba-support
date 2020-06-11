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
#  user_id          :integer
#
# Indexes
#
#  index_financial_events_on_seller_sku_id  (seller_sku_id)
#  index_financial_events_on_user_id        (user_id)
#

class FinancialEvent < ApplicationRecord
  belongs_to :seller_sku
  belongs_to :user

  scope :principal, ->             { where(amount_type:  "Principal").where.not(transaction_type: 'RefundEventList') }
  scope :comission, ->             { where(amount_type:  "Commission").where.not(transaction_type: 'RefundEventList') }
  scope :tax, ->                   { where(amount_type:  "Tax").where.not(transaction_type: 'RefundEventList') }
  scope :shipping_charge, ->       { where(amount_type:  "ShippingCharge").where.not(transaction_type: 'RefundEventList') }
  scope :shipping_charge_back, ->  { where(amount_type:  "ShippingChargeback").where.not(transaction_type: 'RefundEventList') }
  scope :variable_closing_fee, ->  { where(amount_type:  "VariableClosingFee").where.not(transaction_type: 'RefundEventList') }
  scope :refund_commission, ->     { where(amount_type:  "RefundCommission").where.not(transaction_type: 'RefundEventList') }
  scope :shipping_tax, ->          { where(amount_type:  "ShippingTax").where.not(transaction_type: 'RefundEventList') }
  scope :total_amount, ->          { where(amount_type:  "TotalAmount").where.not(transaction_type: 'RefundEventList') }
  scope :gift_wrap, ->             { where(amount_type:  "GiftWrap").where.not(transaction_type: 'RefundEventList') }
  scope :gift_wrap_tax, ->         { where(amount_type:  "GiftWrapTax").where.not(transaction_type: 'RefundEventList') }
  scope :gift_wrap_charge_back, -> { where(amount_type:  "GiftwrapChargeback").where.not(transaction_type: 'RefundEventList') }
  scope :refund_principal,      -> { where(amount_type:  "Principal").where(transaction_type: 'RefundEventList') }

  scope :fba_per_unit_fulfillment_fee, -> {
    where(amount_type:  "FBAPerUnitFulfillmentFee").where.not(transaction_type: 'RefundEventList')
  }
  scope :market_place_facilitator, -> {
    where(amount_type:  "MarketplaceFacilitator").where.not(transaction_type: 'RefundEventList')
  }
  scope :promotion_md_definition_value, -> {
    where(amount_type:  "PromotionMetaDataDefinitionValue").where.not(transaction_type: 'RefundEventList')
  }

  scope :with_orders, -> { where.not(amazon_order_id:  nil) }

  TOTAL_AMOUNT_FINANCIAL_EVENTS = ['Commission', 'CouponClipFee',
                                   'CouponRedemptionFee', 'FixedClosingFee',
                                   'FreshInboundTransportationFee',
                                   'HighVolumeListingFee', 'ImagingServicesFee',
                                   'MFNPostageFee', 'ReferralFee',
                                   'RefundCommission', 'SalesTaxCollectionFee',
                                   'Subscription', 'TextbookRentalBuyoutFee',
                                   'TextbookRentalExtensionFee',
                                   'TextbookRentalServiceFee', 'VariableClosingFee',
                                   'BubblewrapFee', 'FBACustomerReturnPerOrderFee',
                                   'FBACustomerReturnPerUnitFee',
                                   'FBACustomerReturnWeightBasedFee',
                                   'FBADisposalFee', 'FBAFulfillmentCODFee',
                                   'FBAInboundConvenienceFee',
                                   'FBAInboundDefectFee',
                                   'FBAInboundTransportationFee',
                                   'FBAInboundTransportationProgramFee',
                                   'FBALongTermStorageFee',
                                   'FBAOverageFee', 'FBAPerOrderFulfillmentFee',
                                   'FBAPerUnitFulfillmentFee', 'FBARemovalFee',
                                   'FBAStorageFee',
                                   'FBATransportationFee', 'FBAWeightBasedFee',
                                   'FulfillmentFee', 'FulfillmentNetworkFee',
                                   'LabelingFee', 'OpaqueBaggingFee',
                                   'PolybaggingFee', 'SSOFFulfillmentFee',
                                   'TapingFee', 'TransportationFee',
                                   'UnitFulfillmentFee',
                                   'ShippingCharge', 'ReturnShipping',
                                   'GiftWrap', 'GiftwrapChargeback',
                                   'ShippingChargeback'
                                  ]
  TOTAL_TAX_FINANCIAL_EVENTS = ['Tax', 'ShippingTax', 'GiftWrapTax',
                                'MarketplaceFacilitator']
  OTHERS_FINANCIAL_EVENTS = [TOTAL_AMOUNT_FINANCIAL_EVENTS, TOTAL_TAX_FINANCIAL_EVENTS, "PromotionMetaDataDefinitionValue", "Principal"].flatten

  scope :total_amount_for_financials, -> { where(amount_type: TOTAL_AMOUNT_FINANCIAL_EVENTS).where.not(transaction_type: 'RefundEventList') }
  scope :total_tax_for_financials,    -> { where(amount_type:  TOTAL_TAX_FINANCIAL_EVENTS).where.not(transaction_type: 'RefundEventList') }
  scope :promotional_for_financials,  -> { where(amount_type:  "PromotionMetaDataDefinitionValue").where.not(transaction_type: 'RefundEventList') }
  scope :others_for_financials,       -> { where.not(amount_type:  OTHERS_FINANCIAL_EVENTS).where.not(transaction_type: 'RefundEventList') }

  scope :refund_total_amount_for_financials, -> { where(amount_type: TOTAL_AMOUNT_FINANCIAL_EVENTS, transaction_type: 'RefundEventList') }
  scope :refund_total_tax_for_financials,    -> { where(amount_type:  TOTAL_TAX_FINANCIAL_EVENTS, transaction_type: 'RefundEventList') }
  scope :refund_promotional_for_financials,  -> { where(amount_type:  "PromotionMetaDataDefinitionValue", transaction_type: 'RefundEventList') }
  scope :refund_others_for_financials,       -> { where.not(amount_type:  OTHERS_FINANCIAL_EVENTS).where(transaction_type: 'RefundEventList') }
end
