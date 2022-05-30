# == Schema Information
#
# Table name: vendors
#
#  id                        :integer          not null, primary key
#  name                      :string(255)
#  addressline1              :string(255)
#  addressline2              :string(255)
#  city                      :string(255)
#  zipcode                   :string(255)
#  state                     :string(255)
#  account_number            :string(255)
#  contact                   :string(255)
#  title                     :string(255)
#  phone                     :string(255)
#  email                     :string(255)
#  website                   :string(255)
#  dropship                  :boolean
#  crossdock                 :boolean
#  login                     :string(255)
#  password                  :string(255)
#  ref_name                  :string(255)
#  ref_title                 :string(255)
#  ref_phone                 :string(255)
#  ref_email                 :string(255)
#  ref_fax                   :string(255)
#  ship_fba                  :string(255)
#  ship_ltl                  :string(255)
#  sticker_unit              :string(255)
#  ship_tier                 :string(255)
#  tier_price                :string(255)
#  cc_tran                   :string(255)
#  leadtime                  :integer          default(14)
#  user_id                   :integer
#  vendor_category_id        :integer
#  inactive                  :boolean          default(FALSE)
#  supplier_prefix           :string(255)      default("")
#  file_as_po_name           :string(255)
#  po_order_skus_info        :integer
#  auto_po_order_skus_info   :integer
#  po_order_qty_info         :integer
#  auto_po_order_qty_info    :integer
#  po_order_costs_info       :float(24)
#  auto_po_order_costs_info  :float(24)
#  po_order_profit_info      :float(24)
#  auto_po_order_profit_info :float(24)
#  account_status            :string(255)
#  leadtime_min              :integer
#  leadtime_max              :integer
#  vendor_note               :string(255)
#  amazon_category           :string(255)
#  last_refreshed_at         :datetime
#
# Indexes
#
#  index_vendors_on_user_id             (user_id)
#  index_vendors_on_vendor_category_id  (vendor_category_id)
#

class Vendor < ApplicationRecord
  belongs_to :user
  belongs_to :vendor_category
  has_many :skynets, dependent: :delete_all
  has_many  :vendoritems, dependent: :delete_all
  has_many  :customer_invoices, dependent: :delete_all
  has_many  :pending_po_indices, dependent: :delete_all
  has_many  :file_uploads
  has_one  :feed

  belongs_to :warehouse_vendor, foreign_key: :supplier_prefix, primary_key: :supplier_code

  has_many :pos, through: :vendoritems

  has_many :addresses, as: :addressable
  accepts_nested_attributes_for :addresses, allow_destroy: true

  validates :name, presence: true, uniqueness: { scope: :user_id}

  accepts_nested_attributes_for :skynets, allow_destroy: true
  accepts_nested_attributes_for :vendoritems, allow_destroy: true

  def po_order_qty
    pos.joins(vendoritem: :vendorasin).vendor_pos.sum(:order_quantity)
  end

  def po_order_costs
    pos.joins(vendoritem: :vendorasin).vendor_pos.sum(&:order_cost)
  end

  def po_order_profit
    pos.joins(vendoritem: :vendorasin).vendor_pos.sum(&:order_profit)
  end

  def po_order_skus
    pos.joins(vendoritem: :vendorasin).vendor_pos.count(:id)
  end

  def auto_po_order_qty
    pos.joins(vendoritem: :vendorasin).auto_generated.sum(:order_quantity)
  end

  def auto_po_order_costs
    pos.joins(vendoritem: :vendorasin).auto_generated.sum(&:order_cost)
  end

  def auto_po_order_profit
    pos.joins(vendoritem: :vendorasin).auto_generated.sum(&:order_profit)
  end

  def auto_po_order_skus
    pos.joins(vendoritem: :vendorasin).auto_generated.count(:id)
  end

  def deleteable?
    outbound_shipments = OutboundShipment.joins(pending_po: :pending_po_index).where(:pending_po_indices => {:vendor_id => id})
    pending_pos = PendingPo.joins(:pending_po_index).where(:pending_po_indices => {:vendor_id => id})
    pos = Po.joins(:vendoritem).where(:vendoritems => {:vendor_id => id})
    outbound_shipments.blank? && pending_pos.blank? && pos.blank?
  end

  def as_json(option={all_fields: true})
    super.except("created_at", "updated_at").tap do |hash|
      if option[:all_fields]
        hash[:file_as_po_name] = po_code_by_vendor if option[:include_po_code] == true
        hash[:user] = user
        hash[:warehouse_vendor] = warehouse_vendor
      end
      if feed.present?
        hash[:feed_status] = feed.status
        hash[:error_message] = feed.error_message
      end
    end
  end

  def total_pending_po_indices
    pending_po_indices.count
  end

  def po_code_by_vendor
    possibilities = [('A'..'Z'), (1..9)].map(&:to_a).flatten
    random_str = (0...6).map { possibilities[rand(possibilities.length)] }.join
    file_as_po_name || random_str
  end
end
