# == Schema Information
#
# Table name: mws_order_items
#
#  id                      :integer          not null, primary key
#  product_name            :text(65535)
#  sku                     :string(255)
#  asin                    :string(255)
#  number_of_items         :integer
#  item_status             :string(255)
#  quantity                :integer
#  currency                :string(255)
#  item_price              :decimal(10, 2)
#  item_tax                :decimal(10, 2)
#  shipping_price          :decimal(10, 2)
#  shipping_tax            :decimal(10, 2)
#  gift_wrap_price         :decimal(10, 2)
#  gift_wrap_tax           :decimal(10, 2)
#  item_promotion_discount :decimal(10, 2)
#  ship_promotion_discount :decimal(10, 2)
#  promotion_ids           :string(255)
#  is_business_order       :boolean
#  purchase_order_number   :string(255)
#  price_designation       :decimal(10, 2)
#  created_at              :datetime         not null
#  updated_at              :datetime         not null
#  mws_order_id            :integer
#  seller_sku_id           :bigint
#  retailer_purchase_cost  :float(24)
#  credit_card             :string(255)
#  user_status             :string(255)
#  sold_quantity_synced    :boolean          default(FALSE)
#  done_synced_quantity    :integer          default(0)
#
# Indexes
#
#  index_mws_order_items_on_asin                            (asin)
#  index_mws_order_items_on_mws_order_id                    (mws_order_id)
#  index_mws_order_items_on_seller_sku_id_and_mws_order_id  (seller_sku_id,mws_order_id) UNIQUE
#  index_mws_order_items_on_sku                             (sku)
#

class MwsOrderItem < ApplicationRecord
    belongs_to :mws_order
    belongs_to  :seller_sku
    # , foreign_key: :sku, primary_key: :sku

    scope :records_within, -> (n) {joins(:mws_order).where(mws_orders: {purchase_date: n.day.ago..Date.today})}
    scope :last_day_sales, -> (n) {records_within(n).sum(:quantity)}
    scope :within_month, -> { joins(:mws_order).where(mws_orders: {purchase_date: 30.day.ago..Date.today}) }
    scope :ordered, -> {where(user_status: "Ordered")}
    after_save  :set_sku_sales

    def set_sku_sales
      sql = "SUM(CASE WHEN mws_orders.purchase_date > DATE_SUB(NOW(), INTERVAL 1 DAY) THEN quantity Else 0 END) AS one_day, SUM(CASE WHEN mws_orders.purchase_date > DATE_SUB(NOW(), INTERVAL 7 DAY) THEN quantity Else 0 END) AS seven_days, SUM(CASE WHEN mws_orders.purchase_date > DATE_SUB(NOW(), INTERVAL 1 MONTH) THEN quantity Else 0 END) AS one_months, SUM(CASE WHEN mws_orders.purchase_date > DATE_SUB(NOW(), INTERVAL 2 MONTH) THEN quantity Else 0 END) AS two_months, SUM(CASE WHEN mws_orders.purchase_date > DATE_SUB(NOW(), INTERVAL 3 MONTH) THEN quantity Else 0 END) AS three_months, SUM(CASE WHEN mws_orders.purchase_date > DATE_SUB(NOW(), INTERVAL 1 YEAR) THEN quantity Else 0 END) AS one_year"

      sales = MwsOrderItem.select(sql).joins(:mws_order).where(sku: self.sku).first
      if seller_sku.present? && sales.present?
        self.seller_sku.last1daysales = sales.one_day
        self.seller_sku.last7daysales = sales.seven_days
        self.seller_sku.last30daysales = sales.one_months
        self.seller_sku.last60daysales = sales.two_months
        self.seller_sku.last90daysales = sales.three_months
        self.seller_sku.last360daysales = sales.one_year

        self.seller_sku.save
      end
    end

    def estimated_fees
      return 0 if seller_sku.blank? || seller_sku.vendorasin.blank?

      seller_sku.vendorasin.fbafee.to_f + seller_sku.vendorasin.commissiionfee.to_f + seller_sku.vendorasin.storagefee.to_f + seller_sku.vendorasin.variableclosingfee.to_f
    end

    def as_json(options = {})
      super.except("created_at, updated_at").tap do |hash|
        hash[:mws_order] = mws_order
        hash[:item_name] = seller_sku&.item_name || seller_sku&.vendorasin.try(:name)
        hash[:small_image] = seller_sku&.vendorasin.try(:small_image)
      end
    end
end
