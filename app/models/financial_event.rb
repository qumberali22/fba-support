# == Schema Information
#
# Table name: financial_events
#
#  id                 :integer          not null, primary key
#  amazon_order_id    :string(255)
#  amount_type        :string(255)
#  posted_date        :datetime
#  seller_sku_id      :bigint
#  transaction_type   :string(255)
#  quantity           :integer
#  amount             :float(24)
#  currency_code      :string(255)
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  reconcile_status   :string(255)      default("pending")
#  user_id            :integer
#  is_quantity_synced :boolean          default(FALSE)
#  synced_quantity    :integer          default(0)
#
# Indexes
#
#  index_financial_events_on_amazon_order_id   (amazon_order_id)
#  index_financial_events_on_amount_type       (amount_type)
#  index_financial_events_on_posted_date       (posted_date)
#  index_financial_events_on_seller_sku_id     (seller_sku_id)
#  index_financial_events_on_transaction_type  (transaction_type)
#  index_financial_events_on_user_id           (user_id)
#  unique_record                               (amazon_order_id,amount_type,posted_date,seller_sku_id,transaction_type,user_id) UNIQUE
#  user_financial_event                        (user_id,posted_date,amazon_order_id,seller_sku_id,amount_type,transaction_type) UNIQUE
#

class FinancialEvent < ApplicationRecord
  belongs_to :seller_sku
  belongs_to :user
  #default_scope { where.not(transaction_type: 'RefundEventList') }
  default_scope {where.not(amount_type: "FailedDisbursement")}

  after_create :sync_refund_status, if: :check_for_refund_list
  validates :user_id, uniqueness: {scope: [:amazon_order_id, :amount_type, :posted_date, :seller_sku_id, :transaction_type]}

  scope :principal, ->             { where(amount_type:  "Principal").without_refunds }
  scope :comission, ->             { where(amount_type:  "Commission").without_refunds }
  scope :tax, ->                   { where(amount_type:  "Tax").without_refunds }
  scope :shipping_charge, ->       { where(amount_type:  "ShippingCharge").without_refunds }
  scope :shipping_charge_back, ->  { where(amount_type:  "ShippingChargeback").without_refunds }
  scope :variable_closing_fee, ->  { where(amount_type:  "VariableClosingFee").without_refunds }
  scope :refund_commission, ->     { where(amount_type:  "RefundCommission").without_refunds }
  scope :shipping_tax, ->          { where(amount_type:  "ShippingTax").without_refunds }
  scope :total_amount, ->          { where(amount_type:  "TotalAmount").without_refunds }
  scope :gift_wrap, ->             { where(amount_type:  "GiftWrap").without_refunds }
  scope :gift_wrap_tax, ->         { where(amount_type:  "GiftWrapTax").without_refunds }
  scope :gift_wrap_charge_back, -> { where(amount_type:  "GiftwrapChargeback").without_refunds }
  scope :refund_principal,      -> { where(amount_type:  "Principal").where(transaction_type: 'RefundEventList') }
  scope :without_refunds,        -> { where.not(transaction_type: 'RefundEventList') }

  scope :fba_per_unit_fulfillment_fee, -> {
    where(amount_type:  "FBAPerUnitFulfillmentFee").without_refunds
  }
  scope :market_place_facilitator, -> {
    where(amount_type:  "MarketplaceFacilitator").without_refunds
  }
  scope :promotion_md_definition_value, -> {
    where(amount_type:  "PromotionMetaDataDefinitionValue").without_refunds
  }

  scope :with_orders, -> { where.not(amazon_order_id:  nil) }

  scope :refund_principal, -> {
    where(amount_type:  "Principal").where(transaction_type: 'RefundEventList')
  }

  scope :refund_total_amount_for_financials, -> {
    where(amount_type: TOTAL_AMOUNT_FINANCIAL_EVENTS, transaction_type: 'RefundEventList')
  }

  scope :refund_total_tax_for_financials, -> {
    where(amount_type:  TOTAL_TAX_FINANCIAL_EVENTS, transaction_type: 'RefundEventList')
  }

  scope :refund_promotional_for_financials, -> {
    where(amount_type:  "PromotionMetaDataDefinitionValue", transaction_type: 'RefundEventList')
  }
  scope :refund_others_for_financials, -> {
    where.not(amount_type:  OTHERS_FINANCIAL_EVENTS).where(transaction_type: 'RefundEventList')
  }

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

  scope :total_amount_for_financials, -> { where(amount_type: TOTAL_AMOUNT_FINANCIAL_EVENTS).without_refunds }
  scope :total_tax_for_financials,    -> { where(amount_type:  TOTAL_TAX_FINANCIAL_EVENTS).without_refunds }
  scope :promotional_for_financials,  -> { where(amount_type:  "PromotionMetaDataDefinitionValue").without_refunds }
  scope :others_for_financials,       -> { where.not(amount_type:  OTHERS_FINANCIAL_EVENTS).without_refunds }

  scope :refund_total_amount_for_financials, -> { where(amount_type: TOTAL_AMOUNT_FINANCIAL_EVENTS, transaction_type: 'RefundEventList') }
  scope :refund_total_tax_for_financials,    -> { where(amount_type:  TOTAL_TAX_FINANCIAL_EVENTS, transaction_type: 'RefundEventList') }
  scope :refund_promotional_for_financials,  -> { where(amount_type:  "PromotionMetaDataDefinitionValue", transaction_type: 'RefundEventList') }
  scope :refund_others_for_financials,       -> { where.not(amount_type:  OTHERS_FINANCIAL_EVENTS).where(transaction_type: 'RefundEventList') }

  def check_for_refund_list
    transaction_type == 'RefundEventList' && amount_type == 'Principal'
  end

  def sync_refund_status
    return if user.auto_ordering_auth_token.present? && Rails.env.production?

    payload = { orderIds: [amazon_order_id] }
    headers = {
      'Content-Type' => 'application/json',
      'Authorization' => "Bearer #{user.auto_ordering_auth_token}"
    }
    response = HTTParty.patch(
      "#{ENV['AO_API_URL']}/api/v1/order/sync-refund-status",
      body: payload.to_json,
      headers: headers
    )
    if response.parsed_response['success']
      true
    else
      errors.add(:base, response.parsed_response['message'])
      false
    end
  end
end
