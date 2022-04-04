# == Schema Information
#
# Table name: vendorasins
#
#  id                               :bigint           not null, primary key
#  asin                             :string(255)
#  brand_id                         :integer
#  name                             :text(16777215)
#  salesrank                        :integer
#  packagequantity                  :integer          default(1)
#  buyboxprice                      :decimal(64, 2)   default(0.0)
#  referenceoffer                   :decimal(64, 2)
#  referenceoffertype               :string(255)
#  fbafee                           :decimal(64, 2)   default(0.0)
#  storagefee                       :decimal(64, 2)   default(0.0)
#  variableclosingfee               :decimal(64, 2)   default(0.0)
#  commissionpct                    :decimal(10, )    default(0)
#  commissiionfee                   :decimal(64, 2)   default(0.0)
#  inboundshipping                  :decimal(64, 2)
#  salespermonth                    :decimal(10, )    default(0)
#  totaloffers                      :integer          default(0)
#  fbaoffers                        :integer          default(0)
#  fbmoffers                        :integer          default(0)
#  lowestfbaoffer                   :decimal(64, 2)   default(0.0)
#  lowestfbmoffer                   :decimal(64, 2)   default(0.0)
#  isbuyboxfba                      :boolean          default(FALSE)
#  product_type_id                  :integer
#  ranked_category_id               :integer
#  weight                           :decimal(64, 2)
#  length                           :decimal(64, 2)
#  width                            :decimal(64, 2)
#  height                           :decimal(64, 2)
#  created_at                       :datetime         not null
#  updated_at                       :datetime         not null
#  product_groups_id                :integer
#  packagewidth                     :decimal(64, 2)
#  packageheight                    :decimal(64, 2)
#  packagelength                    :decimal(64, 2)
#  packageweight                    :decimal(64, 2)
#  notes                            :text(16777215)
#  review                           :decimal(10, )    default(0)
#  numreview                        :integer          default(0)
#  amazonoffer                      :boolean          default(FALSE)
#  totalfbafee                      :decimal(64, 2)   default(0.0)
#  mpn                              :string(255)      default("")
#  ean                              :string(255)      default("")
#  upc                              :string(255)      default("")
#  invalidid                        :boolean          default(FALSE)
#  fetched                          :integer          default(1)
#  amazon_selling                   :boolean          default(FALSE)
#  bbp_seller                       :string(255)
#  small_image                      :string(255)
#  medium_image                     :string(255)
#  large_image                      :string(255)
#  manufacturer                     :string(255)
#  manufacturer_minimum_age         :integer
#  inner_category                   :string(255)
#  inner_category_id                :string(255)
#  outer_category                   :string(255)
#  outer_category_id                :string(255)
#  sales_rank_30_drop_pct           :float(24)        default(0.0)
#  sales_rank_90_drop_pct           :float(24)        default(0.0)
#  amazon_current                   :float(24)        default(0.0)
#  amazon_30_avg                    :float(24)        default(0.0)
#  amazon_60_avg                    :float(24)        default(0.0)
#  amazon_180_avg                   :float(24)        default(0.0)
#  new_current                      :float(24)        default(0.0)
#  new_30_avg                       :float(24)        default(0.0)
#  new_60_avg                       :float(24)        default(0.0)
#  new_180_avg                      :float(24)        default(0.0)
#  bbp_30_drop_pct                  :float(24)        default(0.0)
#  bbp_90_drop_pct                  :float(24)        default(0.0)
#  reference_offer                  :float(24)        default(0.0)
#  reference_offer_type             :string(200)      default("")
#  availability_amazon              :string(25)       default("")
#  isbn                             :string(255)
#  prep_instructions                :string(255)
#  is_category_scraped              :boolean          default(FALSE)
#  main_category                    :string(255)
#  sub_category                     :string(255)
#  dm_status                        :string(255)
#  dm_message                       :text(65535)
#  last_refresh_date_for_fees       :datetime
#  last_refresh_date_for_dimensions :datetime
#  storage_fee_from_jan_to_sep      :float(24)
#  storage_fee_from_oct_to_dec      :float(24)
#  size_tier                        :string(255)
#  marketplace_id                   :string(255)
#
# Indexes
#
#  index_vendorasins_on_asin_and_marketplace_id  (asin,marketplace_id) UNIQUE
#  index_vendorasins_on_brand_id                 (brand_id)
#  index_vendorasins_on_ean                      (ean)
#  index_vendorasins_on_isbn                     (isbn)
#  index_vendorasins_on_mpn                      (mpn)
#  index_vendorasins_on_product_groups_id        (product_groups_id)
#  index_vendorasins_on_product_type_id          (product_type_id)
#  index_vendorasins_on_ranked_category_id       (ranked_category_id)
#  index_vendorasins_on_upc                      (upc)
#

require 'test_helper'

class VendorasinTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
