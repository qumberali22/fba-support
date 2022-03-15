# == Schema Information
#
# Table name: vendoritems
#
#  id               :integer          not null, primary key
#  cost             :decimal(64, 2)   default(0.0), not null
#  vendortitle      :text(16777215)
#  vendorasin_id    :bigint
#  vendor_id        :integer
#  asin             :string(11)
#  upc              :string(20)
#  isbn             :string(255)
#  ean              :string(255)
#  created_at       :datetime         not null
#  updated_at       :datetime         not null
#  vendorsku        :string(120)      default("")
#  packcount        :integer          default(1)
#  seller_sku_id    :bigint
#  pre_defined_sku  :string(255)
#  min_price        :decimal(10, 2)   default(0.0)
#  max_price        :decimal(10, 2)   default(0.0)
#  item_description :text(16777215)
#  case_quantity    :integer
#  inbound_fee      :float(24)
#  catalog_cost     :float(24)        default(0.0)
#  marketplace_id   :string(255)
#
# Indexes
#
#  index_vendoritems_on_asin_and_upc                 (asin,upc)
#  index_vendoritems_on_case_quantity                (case_quantity)
#  index_vendoritems_on_seller_sku_id                (seller_sku_id)
#  index_vendoritems_on_vendor_id                    (vendor_id)
#  index_vendoritems_on_vendorasin_id                (vendorasin_id)
#  index_vendoritems_on_vendorasin_id_and_vendor_id  (vendorasin_id,vendor_id) UNIQUE
#  index_vendoritems_on_vendorsku                    (vendorsku)
#

class Vendoritem < ApplicationRecord
  # default_scope { where(marketplace_id: "ATVPDKIKX0DER") }
  belongs_to :vendorasin
  belongs_to :user
  belongs_to :seller_sku
  has_one :po, dependent: :destroy
  has_many  :pending_pos, dependent: :destroy
  has_many  :outbound_shipments, through: :pending_pos
  has_many  :location_items, foreign_key: "storeditem_id"
  has_many  :locations, through: :location_items
  has_many  :staging_inventories
  has_many  :work_orders, class_name: 'OutboundShipment'

  accepts_nested_attributes_for :vendorasin, reject_if: proc { |attributes| attributes['name'].blank? }
  validates :packcount, numericality: { greater_than: 0 }

  after_update :update_pos_and_pending_pos, if: :packcount_changed?
  after_update :update_ssku_cost, if: :cost_changed?

  def update_ssku_cost
    seller_sku.update(cost: cost) if seller_sku && cost.to_f > 0.0
  end

  def update_pos_and_pending_pos
    pending_pos.update_all(bundle_quantity: packcount) if packcount_changed?
    po.update_column(:bundle_quantity, packcount) if po.present? && packcount_changed?
  end


  belongs_to :vendor

  scope :profitable, -> {joins(:vendorasin).where("vendorasins.buyboxprice- vendoritems.cost * packcount - vendorasins.fbafee - vendorasins.commissiionfee > 0")}

  scope :find_sellersku, -> (column, value) {joins(:seller_sku).where("seller_skus.#{column} LIKE ?", "%#{value}%")}

  scope :missing_asin, -> {where("vendorasin_id = 0")}
  def profit
    return (vendorasin.try(:buyboxprice).to_f - cost.to_f * packcount.to_i - vendorasin.try(:fbafee).to_f - prep_fee - vendorasin&.current_commissiionfee(vendorasin.try(:buyboxprice)).to_f - current_storage_fee).to_f.round(2)
  end

  def excel_profit
    return (vendorasin.try(:buyboxprice).to_f - cost.to_f * packcount.to_i - vendorasin.try(:fbafee).to_f - vendorasin&.current_commissiionfee(vendorasin.try(:buyboxprice)).to_f).to_f.round(2)
  end

  def margin
    if vendorasin.nil? || vendorasin.buyboxprice.nil? || cost.nil? || vendorasin.fbafee.nil?
      return 0
    else
      return (profit / cost / [packcount.to_i, 1].max * 100).to_f.round(2)
    end
  end

  def custom_margin(bundle_quantity = 1)
    return 0 if vendorasin.nil? || vendorasin.buyboxprice.nil? || cost.nil? || vendorasin.fbafee.nil?

    (custom_profit(bundle_quantity) / cost / bundle_quantity * 100).to_f.round(2)
  end

  def custom_profit(bundle_quantity = 1)
    (vendorasin.try(:buyboxprice).to_f - cost.to_f * bundle_quantity.to_i - vendorasin.try(:fbafee).to_f - prep_fee - vendorasin&.current_commissiionfee(vendorasin.try(:buyboxprice)).to_f - current_storage_fee).to_f.round(2)
  end

  def packcost
    ([packcount.to_i, 1].max || 1) *cost
  end

  def self.sorted_by_margin
    all.order(:cost)
  end

  def title
    title = vendortitle || vendorasin&.name || seller_sku&.item_name
    title.presence || "Missing Name"
  end

  def as_json(options={ asin_seller_required: false })
    json_record = {
            id: id,
            upc: upc,
            asin: asin.presence || try(:vendorasin).try(:asin),
            vendortitle: vendortitle,
            item_description: item_description,
            vendor: vendor&.name,
            vendor_id: vendor_id,
            cost: cost,
            case_quantity: case_quantity,
            inbound_fee: inbound_fee,
            catalog_cost: catalog_cost,
            buyboxprice: try(:vendorasin).try(:buyboxprice),
            fbafee: try(:vendorasin).try(:fbafee),
            storagefee: current_storage_fee,
            variableclosingfee: try(:vendorasin).try(:variableclosingfee),
            commissionpct: try(:vendorasin).try(:commissionpct),
            commissiionfee: vendorasin&.current_commissiionfee(vendorasin.try(:buyboxprice)).to_f,
            salespermonth: try(:vendorasin).try(:salespermonth),
            review: try(:vendorasin).try(:review),
            packagequantity: try(:vendorasin).try(:packagequantity),
            totaloffers: try(:vendorasin).try(:totaloffers),
            fbaoffers: try(:vendorasin).try(:fbaoffers),
            fbmoffers: try(:vendorasin).try(:fbmoffers),
            salesrank: try(:vendorasin).try(:salesrank),
            margin: margin,
            profit: profit,
            packcount: packcount,
            packcost: packcost,
            vendorsku: vendorsku,
            product_groups_id: try(:vendorasin).try(:product_groups_id),
            sku: sellersku,
            bbs: bbs,
            vendorasin_id: vendorasin_id,
            product_type: try(:vendorasin).try(:product_type).try(:name),

            vendorasin: vendorasin,
            seller_sku: seller_sku,
            vendor_obj: vendor,
            full_name: try(:vendor).try(:user).try(:full_name),
            brand: try(:vendorasin).try(:brand),
            product_category: try(:vendorasin).try(:product_category),
            ranked_category: try(:vendorasin).try(:raked_category),
            current_storage_fee: current_storage_fee,
            asin_seller: try(:vendorasin).try(:asin_sellers)&.first,
          }
    json_record.delete(:asin_seller) unless options[:asin_seller_required]
    json_record
  end

  def sellersku
    unless seller_sku.nil?
      seller_sku.sku
    end
  end

  def bbs
    return unless vendorasin
    if vendorasin.amazon_selling
        "AMZ"
    elsif vendorasin.fbaoffers.to_i > 0
        "FBA"
    else
        "FBM"
    end
  end

  def self.bbs_search(bbs)
      if bbs == "AMZ"
          joins(:vendorasin).where("vendorasins.amazon_selling = true")
      elsif bbs == "FBA"
          joins(:vendorasin).where("vendorasins.amazon_selling = false and vendorasins.fbaoffers > 0")
      else
          joins(:vendorasin).where("vendorasins.amazon_selling = false and vendorasins.fbaoffers = 0 and vendorasins.fbmoffers > 0")
      end
  end

  def self.profit()
    # if op == '='
    #   where("(vendorasins.buyboxprice-cost*packcount-vendorasins.fbafee) = #{value}")
    # elsif op == '<'

    #   where("(vendorasins.buyboxprice-cost*packcount-vendorasins.fbafee) < #{value}")
    # end
    # if vendorasin.buyboxprice.nil? || cost.nil? || vendorasin.fbafee.nil?
    #   return 0
    # else
    #   return (profit / cost / packcount * 100).to_f.round(2)
    # end
    0
  end

  def self.number_compare(op, value, field)
    if field == 'profit'
      where("(vendorasins.buyboxprice-vendoritems.cost*vendoritems.packcount-vendorasins.fbafee) #{op} #{value}")
    elsif field == 'margin'
      where("(vendorasins.buyboxprice-vendoritems.cost*vendoritems.packcount-vendorasins.fbafee)/cost*100 #{op} #{value}")
    else
        where("#{field} #{op} #{value}")
    end
  end

  def prep_fee
    fee = 0.0
    unless seller_sku.nil?
      unless seller_sku.prepinstruction.nil?
        if seller_sku.prepinstruction.downcase.include? "Labeling".downcase
          fee += LABELING_CHARGES
        end
        if seller_sku.prepinstruction.downcase.include? "Bubble".downcase
          fee += BUBBLE_CHARGES
        end
        if seller_sku.prepinstruction.downcase.include? "Polybag".downcase and packcount.to_i <= 1
          fee += POLYBAG_CHARGES
        end
        if seller_sku.prepinstruction.downcase.include? "Box".downcase
          fee += BOX_CHARGES
        end
        if seller_sku.prepinstruction.downcase.include? "Taping".downcase
          fee += TAPING_CHARGES
        end
        if [packcount.to_i, 1].max  > 1
          fee += QUANTITY_IN_CASE_CHARGES
        end
      end
    end
    fee
  end

  def update_seller_sku(update_vendor = false)
    if seller_sku
      formatted_margin = margin.infinite? ? 0.0 : margin
      seller_sku.update(profit: profit,
                        margin: formatted_margin,
                        min_price: min_price.to_f,
                        max_price: max_price.to_f,
                        pack_count: [packcount.to_i, 1].max)
      seller_sku.update(vendor_id: vendor.id) if update_vendor
    end
  end

  def return_on_investment
    "#{((profit.to_f / cost.to_f) * 100).round(2)}%"
  end

  def current_storage_fee
    try(:vendorasin)&.month_wise_storage_fee.to_f
  end

  def amazon_pack_cost
    (cost.to_f * vendorasin.packagequantity.to_i).round(2)
  end

  def complete_fba_fee
    vendorasin.fbafee.to_f + current_storage_fee.to_f
  end

  def upc
    current_upc = super
    current_upc.presence || vendorasin&.upc
  end
end
