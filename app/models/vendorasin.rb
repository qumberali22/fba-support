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

class Vendorasin < ApplicationRecord
  belongs_to :product_group
  belongs_to :brand
  belongs_to :raked_category
  belongs_to :product_type
  has_many :vendoritems
  has_many :vendors, through: :vendoritems
  # has_many :pos, through: :vendoritems

  has_many :entries
  has_many :seller_skus
  has_many :asin_sellers, foreign_key: :asin_str, primary_key: :asin
  has_many :asin_with_costs

  # default_scope { where(marketplace_id: "ATVPDKIKX0DER") }

  scope :needed_updated, -> {where(fetched:  0)}
  def self.updatetotalfee
    self.update_attribute(:totalfbafee, fbafee + current_commissiionfee(buyboxprice) + month_wise_storage_fee + variableclosingfee)
  end

  def current_commissiionfee(price)
    price.to_f * commissionpct.to_i * 0.01
  end

  def buyboxprice
    return super if super.to_f > 0.0
    asin_seller = asin_sellers.first
    buy_box_price ||= 0.0
    buy_box_price = asin_seller.listing_price.to_f + asin_seller.shipping.to_f if asin_seller
  end

  def all_dimensions_present?
     packageheight.present? && packagewidth.present? && packagelength.present? && packageweight.present?
  end

  def update_bundle_quantity_to_roots(pack_count, user_id)
    seller_skus.where(user_id: user_id).each do |ssku|
      ssku.update_column(:pack_count, pack_count)
      ssku.update_vendoritems_pos_and_pending_pos
    end
  end

  def cubic_feet
    return nil unless all_dimensions_present?
    ((packagelength * packagewidth * packageheight) / 1728).to_f.round(4)
  end

  def current_size_tier
    product_size_tier ||= "N/A"
    return product_size_tier unless all_dimensions_present?

    sorted_array = [packageheight, packagewidth, packagelength].sort
    shortest_side = sorted_array.min.to_f
    longest_side = sorted_array.max.to_f
    median_side = sorted_array[1].to_f # Middle value will be median
    girth = (shortest_side + median_side) * 2
    length_plus_girth = longest_side + girth

    if longest_side <= 15 && median_side <=12 && shortest_side <= 0.75 && packageweight <= 0.75
      product_size_tier = 'Small Standard Size'
    elsif longest_side <= 18 && median_side <= 14 && shortest_side <= 8 && packageweight <= 20
      product_size_tier = 'Large Standard Size'
    elsif longest_side <= 60 && packageweight <= 70 && length_plus_girth <= 130 && median_side <=30
      product_size_tier = 'Small Oversize'
    elsif longest_side <= 108 && packageweight <= 150
      if (length_plus_girth <= 130)
        product_size_tier = 'Medium Oversize'
      elsif (length_plus_girth <= 165)
        product_size_tier = 'Large Oversize'
      end
    elsif longest_side > 108 && packageweight > 150 && length_plus_girth > 165
      product_size_tier = 'Special Oversize'
    end
    product_size_tier
  end

  def size_tier_by_item
    product_size_tier ||= "N/A"
    return product_size_tier unless all_item_dimensions_present?
    girth = height * width
    sorted_array = [height, width, length].sort
    shortest_side = sorted_array.min.to_f
    longest_side = sorted_array.max.to_f
    median_side = sorted_array[1].to_f # Middle value will be median
    length_plus_girth = longest_side + girth

    if longest_side <= 15 && median_side <=12 && shortest_side <= 0.75 && weight <= 12
      product_size_tier = 'Small Standard Size'
    elsif longest_side <= 18 && median_side <= 14 && shortest_side <= 8 && weight <= 20
      product_size_tier = 'Large Standard Size'
    elsif longest_side <= 60 && weight <= 70 && length_plus_girth <= 130
      product_size_tier = 'Small Oversize'
    elsif longest_side <= 108 && weight <= 150
      if (length_plus_girth <= 130)
        product_size_tier = 'Medium Oversize'
      elsif (length_plus_girth <= 165)
        product_size_tier = 'Large Oversize'
      end
    elsif longest_side > 108 && weight > 150 && length_plus_girth > 165
      product_size_tier = 'Special Oversize'
    end
    product_size_tier
  end

  def current_storage_fee
    return 0 unless all_dimensions_present?
    current_month_index = Date.today.strftime("%m").to_i
    if current_month_index.between?(1, 9)
      fee = current_size_tier.downcase.include?("standard") ? (0.69 * cubic_feet) : (0.48 * cubic_feet)
    else
      fee = current_size_tier.downcase.include?("standard") ? (2.40 * cubic_feet) : (1.20 * cubic_feet)
    end
    fee.round(8)
  end

  def pack_count_for_vendor_item
    (packagequantity.to_i.zero? ? 1 : packagequantity)
  end

  def all_dimensions_zero?
    combined_dimensions = [packageheight.to_f, packagewidth.to_f, packagelength.to_f, packageweight.to_f].uniq
    combined_dimensions.length == 1 && combined_dimensions == [0.0]
  end

  def all_item_dimensions_present?
    height.present? && width.present? && length.present? && weight.present? && !(all_item_dimensions_zero?)
  end

  def all_item_dimensions_zero?
    combined_dimensions = [height.to_f, width.to_f, length.to_f, weight.to_f].uniq
    combined_dimensions.length == 1 && combined_dimensions == [0.0]
  end

  def fba_fee_by_item
    size_tier = if current_size_tier != "N/A"
                    current_size_tier
                elsif size_tier_by_item != "N/A"
                  size_tier_by_item
                end
    return 2.63 if size_tier.nil?
    if size_tier.include?("Small Standard")
      2.50
    elsif size_tier.include?("Large Standard")
      3.48
    elsif size_tier.include?("Small Oversize")
      8.26
    elsif size_tier.include?("Mediumn Oversize")
      11.37
    elsif size_tier.include?("Large Oversize")
      75.78
    elsif size_tier.include?("Special Oversize")
      137.32
    else
      2.63
    end
  end

  def buy_box_seller
    isbuyboxfba ? "FBA" : "FBM"
  end

  def inbound_shipping
    inboundshipping.presence || 1
  end

  def calculate_prep_fee
    fee = 0.0
    unless prep_instructions.nil?
      if prep_instructions.downcase.include? "Labeling".downcase
        fee += LABELING_CHARGES
      end
      if prep_instructions.downcase.include? "Bubble".downcase
        fee += BUBBLE_CHARGES
      end
      if prep_instructions.downcase.include? "Polybag".downcase
        fee += POLYBAG_CHARGES
      end
      if prep_instructions.downcase.include? "Box".downcase
        fee += BOX_CHARGES
      end
      if prep_instructions.downcase.include? "Taping".downcase
        fee += TAPING_CHARGES
      end
      if packagequantity > 1
        fee += QUANTITY_IN_CASE_CHARGES
      end
    end
    fee
  end

  def saturation(user_ids, start_date = (Time.now - 30.days), end_date = Time.now)
    skus = seller_skus.where(user_id: user_ids)
    skus_ids = skus.ids
    fulfillable_quantity = 0
    skus.each do |sku|
      fulfillable_quantity += sku.inventory_histories.last.try(:fulfillable_quantity).to_i
    end
    sales = FinancialEvent.where(seller_sku_id: skus_ids).principal.where(FiltersService.purchase_date_query_string_for_events(start_date, end_date)).sum(:quantity)

    saturation_units = (fulfillable_quantity == 0) ? 0.0 : (sales.to_f/fulfillable_quantity.to_f)*100
    saturation_units_beta = (sales == 0) ? 0.0 : (fulfillable_quantity.to_f/sales.to_f)*100
    [saturation_units, saturation_units_beta]
  end


  def as_json(options={order_id: "", asin_seller_required: false })
    super.tap do |hash|
      if options[:order_id].present?
        hash["asin_with_cost"] = options[:order_id].present? ? asin_with_costs.find_by_order_id(options[:order_id]).as_json() : nil
        ppos = PendingPo.joins(:pending_po_index, :vendoritem).where(pending_po_indices: {order_id: options[:order_id]}).where(vendoritems: {vendorasin_id: id})

        hash["vendorskus"] = ppos.pluck("vendoritems.vendorsku").reject(&:blank?)
      end

      hash["asin_seller"] = asin_sellers&.first if options[:asin_seller_required]
    end
  end

  def month_wise_storage_fee
    return 0 unless all_dimensions_present?
    current_month_index = Date.today.strftime("%m").to_i
    current_month_index.between?(1, 9) ? storage_fee_from_jan_to_sep.to_f : storage_fee_from_oct_to_dec.to_f
  end
end
