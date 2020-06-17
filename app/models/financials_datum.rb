# == Schema Information
#
# Table name: financials_data
#
<<<<<<< HEAD
#  id                          :integer          not null, primary key
#  asin                        :string(255)
#  sku                         :string(255)
#  total_amazon_fee            :float(24)        default(0.0)
#  total_fee                   :float(24)        default(0.0)
#  total_gross_profit          :float(24)        default(0.0)
#  total_net_profit            :float(24)        default(0.0)
#  total_orders                :float(24)        default(0.0)
#  total_other_finances        :float(24)        default(0.0)
#  purchase_date               :datetime
#  created_at                  :datetime         not null
#  updated_at                  :datetime         not null
#  total_sale_price_profit     :float(24)        default(0.0)
#  total_buy_box_profit        :float(24)        default(0.0)
#  total_income                :float(24)        default(0.0)
#  total_taxes                 :float(24)        default(0.0)
#  total_promotions            :float(24)        default(0.0)
#  user_id                     :integer
#  seller_sku_id               :integer
#  total_quantity              :integer
#  refund_units                :integer
#  refund_cost                 :float(24)
#  refund_sale                 :float(24)
#  refund_total_amazon_fee     :float(24)
#  refund_total_orders         :integer
#  refund_total_taxes          :float(24)
#  refund_total_promotions     :float(24)
#  refund_total_other_finances :float(24)
=======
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
#  user_id                 :integer
#  seller_sku_id           :integer
#  total_quantity          :integer
>>>>>>> ab814575ea38e2a590d73522b29a3cd276fd8121
#
# Indexes
#
#  aspu_columns_uniq_index                           (asin,sku,purchase_date,user_id) UNIQUE
#  index_financials_data_on_asin                     (asin)
#  index_financials_data_on_seller_sku_id            (seller_sku_id)
#  index_financials_data_on_sku                      (sku)
#  index_financials_data_on_total_amazon_fee         (total_amazon_fee)
#  index_financials_data_on_total_buy_box_profit     (total_buy_box_profit)
#  index_financials_data_on_total_fee                (total_fee)
#  index_financials_data_on_total_gross_profit       (total_gross_profit)
#  index_financials_data_on_total_income             (total_income)
#  index_financials_data_on_total_net_profit         (total_net_profit)
#  index_financials_data_on_total_orders             (total_orders)
#  index_financials_data_on_total_other_finances     (total_other_finances)
#  index_financials_data_on_total_sale_price_profit  (total_sale_price_profit)
#  index_financials_data_on_user_id                  (user_id)
#

class FinancialsDatum < ApplicationRecord
  belongs_to :user
  belongs_to :seller_sku

  def as_json(*)
    super.tap do |hash|
      hash["purchase_date"] = purchase_date.in_time_zone("Pacific Time (US & Canada)")
    end
  end

  def self.total_gross_profit_between()
    total_cost = left_outer_joins(:seller_sku).sum('total_quantity * seller_skus.cost')
    (sum(:total_income) - total_cost).round(2)
  end


  def self.total_net_profit_between
    total_cost = left_outer_joins(:seller_sku).sum('total_quantity * seller_skus.cost')
    total_fee = sum('total_amazon_fee + total_taxes + total_promotions + total_other_finances')
    ((sum(:total_income) - (total_fee).abs) - total_cost).round(2)
  end

end
