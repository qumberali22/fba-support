# == Schema Information
#
# Table name: pending_po_indices
#
#  id                         :integer          not null, primary key
#  po_index                   :integer
#  po_name                    :string(255)
#  vendor_id                  :integer
#  created_at                 :datetime         not null
#  updated_at                 :datetime         not null
#  pending_status             :integer          default("")
#  company_address_id         :integer
#  vendor_address_id          :integer
#  tracking_number            :text(65535)
#  invoice_file               :string(255)
#  customer_code              :string(255)
#  po_code                    :string(255)
#  labels_status              :string(255)
#  warehouse_id               :integer
#  labels_error_message       :text(65535)
#  for_bulk_shipment          :boolean          default(FALSE)
#  order_id                   :string(255)
#  charged                    :boolean
#  charged_at                 :datetime
#  distro_stripe_charge_id    :string(255)
#  is_credit_added            :boolean
#  sales_confirmation_sent_at :datetime
#  invoice_approved_at        :datetime
#  is_skip_surcharge          :boolean          default(FALSE)
#  charged_amount             :float(24)
#  credit_issued              :float(24)
#  credit_issued_at           :datetime
#  credit_used                :float(24)
#  charged_by_card            :float(24)
#  warehouse_received_amount  :float(24)
#  received_at                :datetime
#  invoice_urls               :text(65535)
#  received_after_approval    :boolean          default(TRUE)
#  distro_qb_charge_id        :string(255)
#  invoice_number             :string(255)
#  deleted_at                 :datetime
#  marked_as_hide             :boolean          default(FALSE)
#  po_for_distro              :boolean          default(FALSE)
#  expected_delivery_at       :datetime
#  fulfilled_to_work_order    :boolean
#  adjustment_amount          :float(24)
#  adjustment_reason          :text(65535)
#  adjustment_date            :datetime
#  credit_charge              :float(24)        default(0.0)
#  cpo_invoice_urls           :text(65535)
#  case_packed                :boolean
#  distro_user_id             :integer
#  storage_status             :string(255)
#  qb_source_type             :string(255)
#  added_at_for_distro        :datetime
#  invoice_status             :integer          default("UNPAID")
#  po_credit_amount           :float(53)
#
# Indexes
#
#  index_pending_po_indices_on_deleted_at  (deleted_at)
#  index_pending_po_indices_on_order_id    (order_id)
#  index_pending_po_indices_on_vendor_id   (vendor_id)
#

class PendingPoIndex < ApplicationRecord
  serialize :invoice_urls, Array
  serialize :cpo_invoice_urls, Array
  acts_as_paranoid
  validates_uniqueness_of :po_code, on: :create

  belongs_to  :vendor
  has_many    :pending_pos, dependent: :delete_all
  has_many    :vendorasins, through: :pending_pos
  has_many    :inbound_shipments
  has_many    :customer_invoices, dependent: :delete_all
  has_many :pending_po_index_arriveds
  after_create :set_po_index
  belongs_to :company_address, class_name: "Address", foreign_key: "company_address_id"
  belongs_to :vendor_address, class_name: "Address", foreign_key: "vendor_address_id"
  belongs_to :warehouse
  enum pending_status: [
    "",
    "Order Submitted to Vendor",
    "Confirmed",
    "Pending Payment",
    "Order Pending Shipment with Vendor",
    "Order Shipped by Vendor(Invoice Retrieved)",
    "Rep Payout",
    "Inbound to Amazon FBA",
    # "Order Cancelled",
    "Cancelled: Not Charged",
    "Sent to Client for Approval",
    "Order Paid (Waiting on shipment/invoice)",
    "Order Pending at 3PL (Ready for Recon)",
    "All",
    "Completed",
    "Cancelled: Refunded to Card",
    "Cancelled: Vendor Credit"
    ]
    enum invoice_status: [
      "UNPAID",
      "PAID",
      "REQUESTED",
      "FAILED"
    ]
  before_save :verify_addresses
  # before_save :generate_customer_code, unless: :customer_code
  mount_uploader :invoice_file, AttachmentUploader
  has_one :order_invoice, foreign_key: "order_id", primary_key: "order_id"
  has_many :distro_histories, dependent: :delete_all

  after_update :tracking_attached_notification, if: :tracking_number_changed?
  after_update :invoice_attached_notification, if: :invoice_file_changed?
  after_update :update_quantity_on_invoice, if: :invoice_approved_at_changed?

  scope :incomplete, ->(address_ids) { where(company_address_id: address_ids) }
  scope :today, -> {where("DATE_FORMAT(received_at, '%Y-%m-%d %H:%i:%S') >= '#{Date.today.strftime("%Y-%m-%d")} 00:00:00' AND DATE_FORMAT(received_at, '%Y-%m-%d %H:%i:%S') <= '#{Date.today.strftime("%Y-%m-%d")} 23:59:59'")}
  scope :by_keyword, ->(keyword) { left_outer_joins(:pending_pos)
                                    .where("lower(pending_po_indices.order_id) LIKE lower(:search)
                                            OR lower(po_code) LIKE lower(:search)
                                            OR lower(po_name) LIKE lower(:search)
                                            OR lower(users.first_name) LIKE lower(:search)
                                            OR lower(users.email) LIKE lower(:search)
                                            OR lower(tracking_number) LIKE lower(:search)
                                            OR pending_pos.invoice_number Like lower(:search)",
                                            search: "%#{keyword}%").distinct
                                  }

  def tracking_attached_notification
    return if tracking_number.blank?
    # return UserMailer.tracking_number_notification(vendor, self, "Tracking Number has been removed").deliver_now if tracking_number.blank?
    return UserMailer.tracking_number_notification(vendor.user, self, "tracking number has been attached to ").deliver_now if tracking_number_was.blank?
    return UserMailer.tracking_number_notification(vendor.user, self, "tracking number has been changed for").deliver_now
  end

  def invoice_attached_notification
    UserMailer.invoice_attached_notification(vendor.user, self).deliver_later(wait: 1.minute) unless invoice_file.blank?
  end

  scope :per_status, ->(status) {
    if status == "" || status == nil
      where(:pending_status => 0).or(where(:pending_status => nil))
    elsif status == "All"
    else
      where(:pending_status => PendingPoIndex.pending_statuses[status.to_sym])
    end
  }

  def set_po_index
    self.po_index = (PendingPoIndex.where(:vendor_id => vendor_id).maximum('po_index') || 9999) + 1
    self.po_name = "#{customer_code}_#{po_code}"
    self.save
  end

  def as_json(opt = {required_for_arrived: false })
    super.tap do |hash|
        hash[:po_code] = formatted_po_name
      unless opt[:required_for_arrived]
        hash[:vendor] = vendor.as_json
        hash[:company] = company_address.try(:addressable)
        hash[:ship_from] = vendor_address
        hash[:ship_to] = company_address
        hash[:order_qty] = order_qty
        hash[:order_e_cost] = order_e_cost
        hash[:invoice_e_cost] = invoice_e_cost
        hash[:confirmed_qty] = confirmed_qty
        hash[:paid_qty] = paid_qty
        hash[:confiremd_e_cost] = confiremd_e_cost
        hash[:received_quantity] = received_quantity
        hash[:total_shipped_pack] = total_shipped_pack
        hash[:sku_count] = sku_count
        hash[:missing_quantity] = missing_quantity
        hash[:created_at] = created_at.strftime("%B %d, %Y")
        hash[:inbound_shipments] = inbound_shipments
        hash[:pending_pos] = pending_pos.joins(vendoritem: :seller_sku).as_json({ all_info: true }) if opt[:include_pending_po]
        hash[:warehouse] = warehouse
        hash[:ship_to_addresses] = current_ship_to_addresses(opt[:user])
        hash[:invoice_numbers] = invoice_numbers
        # hash[:pending_po] = pending_pos
        # hash[:invoices] = invoices
      end
    end
  end

  def invoice_numbers
    pending_pos.where.not(invoice_number: nil).map{|p| p.invoice_number}.join(", ")
  end

  def first_received_48_hours_ago
    OutboundShipment.where('po_name = ? AND created_at < ?', po_code || po_name, 2.days.ago).present?
  end

  def order_qty
    pending_pos.joins(vendoritem: :seller_sku).sum(:order_quantity)
  end

  def order_cost
    pending_pos.joins(vendoritem: :seller_sku).sum(&:order_cost)
  end

  def invoice_cost
    pending_pos.joins(vendoritem: :seller_sku).sum(&:invoice_cost)
  end

  def order_qty_in_bundle
    pending_pos.joins(vendoritem: :seller_sku).sum(&:order_quantity_in_bundle)
  end

  def order_e_cost
    pending_pos.joins(vendoritem: :seller_sku).sum("order_quantity * pending_pos.cost")
  end

  def invoice_e_cost
    pending_pos.joins(vendoritem: :seller_sku).sum("quantity_on_invoice * pending_pos.cost")
  end

  def confirmed_qty
    pending_pos.joins(vendoritem: :seller_sku).sum(:confirmed_qty)
  end

  def paid_qty
    pending_pos.joins(vendoritem: :seller_sku).sum(:paid_qty)
  end

  def confiremd_e_cost
    pending_pos.joins(vendoritem: :seller_sku).sum("confirmed_qty * pending_pos.cost")
  end

  def received_quantity
    pending_pos.joins(vendoritem: :seller_sku).sum(:received_quantity)
  end

  def total_shipped_pack
    pending_pos.joins(vendoritem: :seller_sku).sum(&:shipped_packs)
  end

  def total_shipped_pack_to_amz
    pending_pos.joins(vendoritem: :seller_sku, work_orders: {inbound_shipment_item: :inbound_shipment}).distinct.where('outbound_shipments.by_new_flow = ? AND inbound_shipments.shipment_status IN (?)', true, InboundShipment::FINAL_SHIPMENT_STATUS).select("COALESCE(SUM(inbound_shipment_items.quantity_shipped), 0) AS final_quantity").first.final_quantity
  end

  def total_shipped_pack_to_amz_in_units
    pending_pos.joins(vendoritem: :seller_sku, work_orders: {inbound_shipment_item: :inbound_shipment}).distinct.where('outbound_shipments.by_new_flow = ? AND inbound_shipments.shipment_status IN (?)', true, InboundShipment::FINAL_SHIPMENT_STATUS).sum(&:shipped_to_amz_in_units)
  end

  def total_shipped_to_amz_in_units
    pending_pos.joins(vendoritem: :seller_sku, work_orders: {inbound_shipment_item: :inbound_shipment}).where('outbound_shipments.by_new_flow = ?', true).distinct.sum(&:shipped_to_amz_in_units)
  end

  def total_shipped_to_amz_in_bundles
    pending_pos.joins(vendoritem: :seller_sku, work_orders: {inbound_shipment_item: :inbound_shipment}).where('outbound_shipments.by_new_flow = ?', true).distinct.sum(&:shipped_to_amz_in_bundles)
  end

  def total_shipped_to_amz_cost
    pending_pos.joins(vendoritem: :seller_sku, work_orders: {inbound_shipment_item: :inbound_shipment}).distinct.where('outbound_shipments.by_new_flow = ? AND inbound_shipments.shipment_status IN (?)', true, InboundShipment::FINAL_SHIPMENT_STATUS).select("COALESCE(SUM(outbound_shipments.in_shipment_quantity * outbound_shipments.ppo_bundle_quantity * pending_pos.cost), 0) AS final_quantity").first.final_quantity
  end

  def total_shipped_pack_to_amz_cost_in_units
    pending_pos.joins(vendoritem: :seller_sku, work_orders: {inbound_shipment_item: :inbound_shipment}).distinct.where('outbound_shipments.by_new_flow = ? AND inbound_shipments.shipment_status IN (?)', true, InboundShipment::FINAL_SHIPMENT_STATUS).select("COALESCE(SUM(inbound_shipment_items.quantity_shipped * outbound_shipments.ppo_bundle_quantity * pending_pos.cost), 0) AS final_quantity").first.final_quantity
  end

  def total_warehouse_received_quantity
    pending_pos.joins(vendoritem: :seller_sku).sum(&:warehouse_received_quantity)
  end

  def total_warehouse_received_quantity_in_units
    pending_pos.joins(vendoritem: :seller_sku).sum(&:warehouse_received_quantity_in_units)
  end

  def warehouse_received_cost_in_units
    pending_pos.joins(vendoritem: :seller_sku).sum(&:warehouse_received_cost_in_units)
  end

  def total_warehouse_pending_quantity
    pending_pos.joins(vendoritem: :seller_sku).sum(&:warehouse_pending_quantity)
  end

  def total_warehouse_pending_quantity_in_units
    pending_pos.joins(vendoritem: :seller_sku).sum(&:warehouse_pending_quantity_in_units)
  end

  def total_amz_received_quantity
    pending_pos.joins(vendoritem: :seller_sku).sum(&:amz_received_quantity)
  end

  def total_amz_received_quantity_in_units
    pending_pos.joins(vendoritem: :seller_sku).sum(&:amz_received_quantity_in_units)
  end

  def amz_received_cost_in_units
    pending_pos.joins(vendoritem: :seller_sku).sum{|pending_po| pending_po.amz_received_quantity_in_units * pending_po.cost}
  end

  def total_missing_inventory_from_amz
    pending_pos.joins(vendoritem: :seller_sku).sum(&:missing_inventory_from_amz)
  end

  def total_missing_inventory_from_amz_cost
    pending_pos.joins(vendoritem: :seller_sku).sum(&:missing_inventory_from_amz_with_cost)
  end

  def total_missing_inventory_from_amz_sales_price
    pending_pos.joins(vendoritem: :seller_sku).sum(&:missing_inventory_from_amz_with_sales_price)
  end

  def total_reimbursed
    pending_pos.joins(vendoritem: :seller_sku).sum(:reimbursed)
  end

  def total_on_invoice
    pending_pos.joins(vendoritem: :seller_sku).sum(:quantity_on_invoice)
  end

  def total_on_invoice_in_bundle
    pending_pos.joins(vendoritem: :seller_sku).sum(&:quantity_on_invoice_in_bundle)
  end

  def shipment_ids
    pending_pos.joins(:work_orders).distinct.map{|pending_po| pending_po.work_orders_with_shipments.pluck("inbound_shipments.shipment_id").uniq}.flatten.join(", ")
  end

  def total_inventory_in_bundle
    pending_pos.joins(vendoritem: :seller_sku).sum{|pending_po| pending_po.vendoritem.seller_sku.quantity_in_inventory }
  end

  def total_inventory_cost
    pending_pos.joins(vendoritem: :seller_sku).sum{|pending_po| pending_po.vendoritem.seller_sku.inventory_cost }
  end

  def total_inventory_with_sales_price
    pending_pos.joins(vendoritem: :seller_sku).sum{|pending_po| pending_po.vendoritem.seller_sku.inventory_price }
  end

  def total_sold
    pending_pos.joins(:work_orders).distinct.sum(&:total_sold_in_bundle)
  end

  def total_sold_cost
    pending_pos.joins(:work_orders, vendoritem: :seller_sku).distinct.sum(&:total_sold_cost)
  end

  def total_sales_amount
    pending_pos.joins(:work_orders, vendoritem: :seller_sku).distinct.sum(&:total_sales_amount)
  end

  def missing_quantity
    pending_pos.joins(vendoritem: :seller_sku).sum(&:missing)
    # received_quantity  > order_qty ? 0 : order_qty -  received_quantity
  end

  def sku_count
    pending_pos.joins(vendoritem: :seller_sku).count(:vendoritem_id)
  end

  def invoices
    invoices = ""
    customer_invoices.each do |invoice|
      invoices = invoices + invoice.invoice_name + ", "
    end

    invoices.chomp(', ')
  end

  def self.status_list
    [
      {'name'=>'', 'value' => ""},
      {'name'=>'Sent', 'value' => "Sent"},
      {'name'=>'Confirmed', 'value' => "Confirmed"},
      {'name'=>'Payment', 'value' => "Payment"},
      {'name'=>'Inbound', 'value' => "Inbound"},
      {'name'=>'Invoice', 'value' => "Invoice"},
      {'name'=>'Rep Payout', 'value' => "Rep Payout"},
      {'name'=>'Completed', 'value' => "Completed"},
    ]
  end

  def verify_addresses
    if company_address.present? and company_address.addressable_type != "Company"
      errors.add(:company_address, 'Invalid Company Address!')
      throw(:abort)
    elsif vendor_address.present? and vendor_address.addressable_type != "Vendor"
      errors.add(:vendor_address, 'Invalid Vendor Address!')
      throw(:abort)
    end
  end

  def generate_customer_code(ppoi_code = nil)
    self.customer_code = generate_po_code
  end

  def generate_po_code
    vendor.user.id.to_s.rjust(4, '0')
  end

  def company
    vendor&.user&.company
  end

  def current_ship_to_addresses(user = nil)
    company_addresses = company ? company.addresses.ids : []
    addresses = Address.where(id: [company_addresses, Address.owner_addresses.ids, company_address_id].flatten)
    return addresses if user.blank? || user.affiliate_manager.blank?

    affiliate_manager_addresses = Address.where(id: user.affiliate_manager&.company&.addresses&.ids)
    addresses = addresses.or(affiliate_manager_addresses)
    addresses.as_json(ids: affiliate_manager_addresses.ids)
  end

  def formatted_po_name
    po_code || po_name
  end

  def update_quantity_on_invoice
    pending_pos.update_all("quantity_on_invoice = order_quantity")
  end

  def warehouse_address
    return "N/A" if company_address.blank?

    "#{company_address.title} - #{company_address.address_line_1}
    , #{company_address.address_line_2}, #{company_address.state_or_province} #{company_address.zipcode}
    , #{company_address.country}"
  end

  def checked_in_units
    pending_pos.sum(:order_quantity)
  end

  def checked_in_units_cost
    pending_pos.sum{|pending_po| pending_po.order_quantity.to_f * pending_po.cost.to_f}
  end

  def received_units
    pending_pos.joins(vendoritem: :seller_sku).sum{|pending_po| pending_po.received_quantity.to_i > pending_po.order_quantity.to_i ? pending_po.order_quantity.to_i : pending_po.received_quantity.to_i }
  end

  def received_units_cost
    pending_pos.joins(vendoritem: :seller_sku).sum{|pending_po| pending_po.cost.to_f * pending_po.received_quantity.to_i > pending_po.order_quantity.to_i ? pending_po.order_quantity.to_i : pending_po.received_quantity.to_i }
  end

end
