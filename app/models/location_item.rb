# == Schema Information
#
# Table name: location_items
#
#  id                   :integer          not null, primary key
#  user_id              :integer
#  location_id          :integer
#  storeditem_id        :integer
#  quantity             :integer
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#  relist_status        :string(255)
#  relist_asin          :string(255)
#  relist_sku           :string(255)
#  relist_message       :string(255)
#  sellable_quantity    :integer          default(0)
#  unsellable_quantity  :integer          default(0)
#  staging_quantity     :integer          default(0)
#  item_status          :string(255)
#  outbound_shipment_id :integer
#  warehouse_id         :integer
#  pending_po_id        :integer
#  note                 :text(65535)
#  deleted_at           :datetime
#  distro_cost          :float(24)
#
# Indexes
#
#  index_location_items_on_deleted_at     (deleted_at)
#  index_location_items_on_location_id    (location_id)
#  index_location_items_on_pending_po_id  (pending_po_id)
#  index_location_items_on_storeditem_id  (storeditem_id)
#  index_location_items_on_user_id        (user_id)
#

class LocationItem < ApplicationRecord
  belongs_to :storeditem, class_name: 'Vendoritem'
  belongs_to :user
  belongs_to :location
  belongs_to :pending_po, optional: true
  belongs_to :outbound_shipment, optional: true
  after_create :generate_invoice_and_invoice_items

  # validates_uniqueness_of :user_id, scope: [:storeditem_id, :location_id, :outbound_shipment_id]
  has_one :staging_inventory, as: :stageable
  has_many :work_orders, as: :workable, class_name: 'OutboundShipment'

  scope :without_work_order, -> {where(outbound_shipment_id: nil)}
  scope :gated_skus, -> { where.not("seller_skus.sku_status = 'OK'").or(where("seller_skus.stranded = true")) }

  def as_json(attrs = {})
    {
      id: id,
      quantity: quantity,
      sellable_quantity: sellable_quantity,
      unsellable_quantity: unsellable_quantity,
      staging_quantity: staging_quantity,
      item_status: item_status,
      relist_status: relist_status,
      relist_message: relist_message,
      relist_sku: relist_sku,
      relist_asin: relist_asin,
      outbound_shipment_id: outbound_shipment_id,
      location: location,
      stored_item: storeditem,
      user: user,
      exist_in_work_order: work_orders.present?,
      created_at: created_at,
      updated_at: updated_at,
      po_name: pending_po.nil? ? nil : pending_po.pending_po_index.formatted_po_name,
      distro_cost: distro_cost
    }
  end

  def auto_add_to_po(vendor_item, update_po = true)
    purchase_order = Po.find_by(vendoritem_id: vendor_item.id)
    #check if location item already attached but different
    quantity_to_be_added = staging_quantity.to_i > 0 ? staging_quantity : sellable_quantity
    if purchase_order and update_po
      purchase_order.update(location_item_id: id)
      total_quantity = (purchase_order.order_quantity || 0) + quantity_to_be_added
      purchase_order.update(order_quantity: total_quantity)
    else
      purchase_order = Po.find_or_create_by(vendoritem_id: vendor_item.id)
      purchase_order.update(location_item_id: id)
      purchase_order.update(order_quantity: quantity_to_be_added) if update_po
    end
    purchase_order
  end

  def update_staging_quantity(quantity)
    if quantity > sellable_quantity
      false
    else
      total_staging_quantity = (staging_quantity || 0) + quantity
      total_sellable_quantity = (sellable_quantity || 0) - quantity
      update(sellable_quantity: total_sellable_quantity , staging_quantity: total_staging_quantity)
    end
  end

  def assign_same_shipments
    return if relist_sku.blank? || relist_asin.blank?
    related_location_items = LocationItem.joins(:storeditem).without_work_order.where("vendoritems.seller_sku_id = ?", storeditem.seller_sku_id).where(user_id: user_id, relist_sku: nil, relist_asin: nil, warehouse_id: warehouse_id)
    related_location_items.update_all(
      relist_status: 'Completed',
      relist_message: 'Completed Successfully!'
    )
  end

  def total_quantity
    sellable_quantity.to_i + unsellable_quantity.to_i
  end

  def generate_invoice_and_invoice_items
    storage_invoice = location.user.storage_invoices.where(warehouse_id: location.warehouse_id, month: I18n.l(Time.current, format: "%B"), year: I18n.l(Time.current, format: "%Y")).first_or_create
    storage_invoice.update(
      name: "Storage Invoice - #{location.user.full_name} - #{storage_invoice.month}/#{storage_invoice.year}",
      status: "Open"
    )
    if storage_invoice.storage_invoice_line_items.where(location_id: location.id, in_use: true).blank?
      storage_invoice.locations << location
    end
  end

  def update_sellable_quantity(quantity)
    total_staging_quantity = (staging_quantity || 0) + quantity
    total_sellable_quantity = (sellable_quantity || 0) - quantity
    update(sellable_quantity: total_sellable_quantity , staging_quantity: total_staging_quantity)
  end

end
