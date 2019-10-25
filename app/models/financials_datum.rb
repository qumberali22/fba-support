# == Schema Information
#
# Table name: financials_data
#
#  id                      :integer          not null, primary key
#  asin                    :string(255)
#  sku                     :string(255)
#  total_amazon_fee        :float(24)        default(0.0)
#  total_fee               :float(24)        default(0.0)
#  total_gross_profit      :float(24)        default(0.0)
#  total_net_profit        :float(24)        default(0.0)
#  total_orders            :float(24)        default(0.0)
#  total_other_finances    :float(24)        default(0.0)
#  purchase_date           :datetime
#  created_at              :datetime         not null
#  updated_at              :datetime         not null
#  total_sale_price_profit :float(24)        default(0.0)
#  total_buy_box_profit    :float(24)        default(0.0)
#  total_income            :float(24)        default(0.0)
#  total_taxes             :float(24)        default(0.0)
#  total_promotions        :float(24)        default(0.0)
#
# Indexes
#
#  index_financials_data_on_asin                            (asin)
#  index_financials_data_on_asin_and_sku_and_purchase_date  (asin,sku,purchase_date) UNIQUE
#  index_financials_data_on_sku                             (sku)
#  index_financials_data_on_total_amazon_fee                (total_amazon_fee)
#  index_financials_data_on_total_buy_box_profit            (total_buy_box_profit)
#  index_financials_data_on_total_fee                       (total_fee)
#  index_financials_data_on_total_gross_profit              (total_gross_profit)
#  index_financials_data_on_total_income                    (total_income)
#  index_financials_data_on_total_net_profit                (total_net_profit)
#  index_financials_data_on_total_orders                    (total_orders)
#  index_financials_data_on_total_other_finances            (total_other_finances)
#  index_financials_data_on_total_sale_price_profit         (total_sale_price_profit)
#

class FinancialsDatum < ApplicationRecord

  def as_json(*)
    super.tap do |hash|
      hash["purchase_date"] = purchase_date.in_time_zone("Pacific Time (US & Canada)")
    end
  end
end
