# == Schema Information
#
# Table name: vendorasins
#
#  id                       :integer          not null, primary key
#  asin                     :string(255)
#  brand_id                 :integer
#  name                     :text(65535)
#  salesrank                :integer
#  packagequantity          :integer          default(1)
#  buyboxprice              :decimal(64, 2)   default(0.0)
#  referenceoffer           :decimal(64, 2)
#  referenceoffertype       :string(255)
#  fbafee                   :decimal(64, 2)   default(0.0)
#  storagefee               :decimal(64, 2)   default(0.0)
#  variableclosingfee       :decimal(64, 2)   default(0.0)
#  commissionpct            :decimal(10, )    default(0)
#  commissiionfee           :decimal(64, 2)   default(0.0)
#  inboundshipping          :decimal(64, 2)
#  salespermonth            :decimal(10, )    default(0)
#  totaloffers              :integer          default(0)
#  fbaoffers                :integer          default(0)
#  fbmoffers                :integer          default(0)
#  lowestfbaoffer           :decimal(64, 2)   default(0.0)
#  lowestfbmoffer           :decimal(64, 2)   default(0.0)
#  isbuyboxfba              :boolean          default(FALSE)
#  product_type_id          :integer
#  ranked_category_id       :integer
#  weight                   :decimal(64, 2)
#  length                   :decimal(64, 2)
#  width                    :decimal(64, 2)
#  height                   :decimal(64, 2)
#  created_at               :datetime         not null
#  updated_at               :datetime         not null
#  product_groups_id        :integer
#  packagewidth             :decimal(64, 2)
#  packageheight            :decimal(64, 2)
#  packagelength            :decimal(64, 2)
#  packageweight            :decimal(64, 2)
#  notes                    :text(65535)
#  review                   :decimal(10, )    default(0)
#  numreview                :integer          default(0)
#  amazonoffer              :boolean          default(FALSE)
#  totalfbafee              :decimal(64, 2)   default(0.0)
#  mpn                      :string(255)      default("")
#  ean                      :string(255)      default("")
#  upc                      :string(255)      default("")
#  invalidid                :boolean          default(FALSE)
#  fetched                  :integer          default(1)
#  amazon_selling           :boolean          default(FALSE)
#  bbp_seller               :string(255)
#  small_image              :string(255)
#  medium_image             :string(255)
#  large_image              :string(255)
#  manufacturer             :string(255)
#  manufacturer_minimum_age :integer
#  inner_category           :string(255)
#  inner_category_id        :string(255)
#  outer_category           :string(255)
#  outer_category_id        :string(255)
#  sales_rank_30_drop_pct   :float(24)        default(0.0)
#  sales_rank_90_drop_pct   :float(24)        default(0.0)
#  amazon_current           :float(24)        default(0.0)
#  amazon_30_avg            :float(24)        default(0.0)
#  amazon_60_avg            :float(24)        default(0.0)
#  amazon_180_avg           :float(24)        default(0.0)
#  new_current              :float(24)        default(0.0)
#  new_30_avg               :float(24)        default(0.0)
#  new_60_avg               :float(24)        default(0.0)
#  new_180_avg              :float(24)        default(0.0)
#  bbp_30_drop_pct          :float(24)        default(0.0)
#  bbp_90_drop_pct          :float(24)        default(0.0)
#  reference_offer          :float(24)        default(0.0)
#  reference_offer_type     :string(200)      default("")
#  availability_amazon      :string(25)       default("")
#
# Indexes
#
#  index_vendorasins_on_asin                (asin) UNIQUE
#  index_vendorasins_on_brand_id            (brand_id)
#  index_vendorasins_on_ean                 (ean)
#  index_vendorasins_on_mpn                 (mpn)
#  index_vendorasins_on_product_groups_id   (product_groups_id)
#  index_vendorasins_on_product_type_id     (product_type_id)
#  index_vendorasins_on_ranked_category_id  (ranked_category_id)
#  index_vendorasins_on_upc                 (upc)
#

class Vendorasin < ApplicationRecord
  belongs_to :product_group
  belongs_to :brand
  belongs_to :raked_category
  belongs_to :product_type
  has_many :vendoritems
  has_many :vendors, through: :vendoritems
  # has_many :pos, through: :vendoritems

  has_many :entries

  has_many  :seller_skus
  has_many    :asin_sellers, foreign_key: :asin, primary_key: :asin
  scope :needed_updated, -> {where(fetched:  0)}
  def self.updatetotalfee
    self.update_attribute(:totalfbafee, fbafee + commissiionfee + storagefee + variableclosingfee)
  end

  def buyboxprice
    return super if super.to_f > 0.0
    asin_seller = AsinSeller.find_by(asin_str: asin)
    buy_box_price ||= 0.0
    buy_box_price = asin_seller.listing_price.to_f + asin_seller.shipping.to_f if asin_seller
  end

end
