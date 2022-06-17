# == Schema Information
#
# Table name: pending_pos
#
#  id                           :integer          not null, primary key
#  order_quantity               :integer
#  received_quantity            :integer          default(0)
#  pending_po_index_id          :integer
#  vendoritem_id                :integer
#  created_at                   :datetime         not null
#  updated_at                   :datetime         not null
#  cost                         :decimal(64, 12)  default(0.0)
#  damaged_qty                  :integer          default(0)
#  mispick_qty                  :integer          default(0)
#  customer_invoice_id          :integer
#  confirmed_qty                :integer          default(0)
#  paid_qty                     :integer          default(0)
#  invoice_id                   :integer
#  warehouse_paid               :decimal(11, 2)   default(0.0)
#  warehouse_invoiced_qty       :integer          default(0)
#  warehouse_invoiced_unit_cost :decimal(11, 2)   default(0.0)
#  status_date                  :datetime
#  status                       :integer          default("")
#  location_item_id             :integer
#  hold_for_pictures            :boolean          default(FALSE)
#  bundle_quantity              :integer
#  case_quantity                :integer
#  order_id                     :string(255)
#  in_shipment_quantity         :integer          default(0)
#  invoice_number               :string(255)
#  ship_fee                     :float(24)        default(0.0)
#  completed                    :boolean          default(FALSE)
#  quantity_on_invoice          :integer
#  reimbursed                   :float(24)
#  buy_box_price                :float(24)
#  distro_cost                  :float(24)
#  corrective_action            :text(65535)
#  vendor_credit                :float(24)        default(0.0)
#  amazon_credit                :float(24)        default(0.0)
#  notes                        :text(65535)
#  amazon_corrective_actions    :text(65535)
#  deleted_at                   :datetime
#  fbafee                       :float(24)
#  prep_fee                     :float(24)
#  commissiionfee               :float(24)
#  storage_fee                  :float(24)
#  vendorsku                    :string(255)
#
# Indexes
#
#  index_pending_pos_on_customer_invoice_id  (customer_invoice_id)
#  index_pending_pos_on_deleted_at           (deleted_at)
#  index_pending_pos_on_invoice_id           (invoice_id)
#  index_pending_pos_on_invoice_number       (invoice_number)
#  index_pending_pos_on_location_item_id     (location_item_id)
#  index_pending_pos_on_order_id             (order_id)
#  index_pending_pos_on_pending_po_index_id  (pending_po_index_id)
#  index_pending_pos_on_vendoritem_id        (vendoritem_id)
#

class PendingPo < ApplicationRecord
  acts_as_paranoid

  belongs_to  :pending_po_index
  belongs_to  :vendoritem
  has_one     :vendorasin, through: :vendoritem
  belongs_to  :customer_invoice
  has_many    :location_items
  has_many    :inbound_shipment_items, dependent: :destroy
  has_many    :inbound_shipplan_items, dependent: :destroy

  # changed to through pending_po
  # belongs_to  :invoice

  has_many  :invoice_items
  has_many  :invoices, through: :invoice_items

  has_many  :outbound_shipments, dependent: :destroy
  has_one :staging_inventory, as: :stageable
  has_many  :work_orders, as: :workable, class_name: 'OutboundShipment'

  validates :vendorsku, uniqueness: {scope: [:pending_po_index_id]}, allow_blank: true

  enum status: ['', "Backorder", "Mismatch", "Confirmed", "Discontinued", "Completed", "All", "Cancelled"]
  HEADERS_FOR_RECON = ["SKU Status", "INVOICE NUMBER", "CREDIT CHARGE", "Date",
                       "PO#", "Vendor", "Item ID", "Item name", "Seller SKU",
                       "ASIN", "VendorSKU", "Unit Price", "Bundle",
                       "Total order QTY", "Total PO Bundle", "Total On Invoice QTY",
                       "Total Invoice Bundle", "Total Units Received To Warehouse", "Total Recieved Bundle",
                       "Vendor Missing Units", "Total Vendor Missing Bundle", "Vendor Missing Total Price",
                       "Corrective Action ",
                       "Total Units shipped to amazon",
                       "Bundles shipped to Amazon", "Warehouse Missing Units", "Warehouse Missing Bundle",
                       "Warehouse Mising Total Price", "FBA SHIPMENT #",
                       "Total Units Received to Amazon",
                       "Bundles Received to Amazon", "Missing at Amazon Bundles",
                       "Missing at Amazon Units",
                       "Amazon Total Price", "Corective action",
                       "Shipment Status ", "NOTES", "Storage Units", "Vendor Credit",
                       "Amazon Credit", "order total","invoice total", "received total",
                       "shipped total", "amazon total", "Storage total"]
  # belongs_to  :seller_sku
  # Item.where('game_name LIKE :search OR genre LIKE :search OR console LIKE :search', search: "%#{search}%")
  scope :search_on, -> (title) { joins(vendoritem: :seller_sku).where('vendoritems.asin LIKE ? OR vendoritems.upc LIKE ? OR vendoritems.vendorsku like ? OR  seller_skus.sku LIKE ?', "%#{title}%", "%#{title}%", "%#{title}%",  "%#{title}%") }

  scope :search_fnsku, ->(fnsku) {joins(vendoritem: :seller_sku).where('seller_skus.fnsku LIKE ?', "%#{fnsku}%")}

  scope :normal_pos, -> { joins(:pending_po_index).where(pending_po_indices: {storage_status: nil}) }

  scope :search_all, -> (vendor, name) { joins(vendoritem: :seller_sku).joins("INNER JOIN vendors on vendors.id = vendoritems.vendor_id").where("vendors.name LIKE ?", "%#{vendor}%").where('vendoritems.vendortitle LIKE ?', "%#{name}%") }

  scope :per_status, ->(status) {
    if status == ""
      where(:status => 0).or(where(:status => nil))
    elsif status == "All"
    else
      where(:status => PendingPo.statuses[status.to_sym])
    end
  }

  after_save :update_vendoritem_and_ssku
  # after_save :update_shipment_invoice_items, if: -> { bundle_quantity_changed? || cost_changed? }

  def bundle_quantity_changed_notification(old_bundle_quantity, user)
    UserMailer.bundle_quantity_changed(old_bundle_quantity, self, vendoritem, user).deliver_now
  end

  def update_vendoritem_and_ssku
    return unless vendoritem
    vendoritem.update(packcount: bundle_quantity) if bundle_quantity_changed?
    vendoritem.update(cost: cost) if cost_changed?
    vendoritem.update_seller_sku(true)
    vendoritem.update_ssku_cost
  end

  # def update_shipment_invoice_items
  #   invoice_items = ShipmentInvoiceItem.joins(:shipment_invoice).where('shipment_invoices.approval_date IS NULL AND shipment_invoices.paid_date IS NULL AND shipment_invoice_items.inbound_shipment_item_id IN (?)', inbound_shipment_item_ids).includes(:inbound_shipment_item).uniq
  #   invoice_items.each do |invoice_item|
  #     invoice_item.update(cost: cost, quantity_in_case: bundle_quantity)
  #   end
  # end

  def order_cost
    order_quantity.to_i * cost
  end

  def invoice_cost
    quantity_on_invoice.to_i * cost
  end

  def order_quantity_in_bundle
    (order_quantity.to_i / bundle_quantity.to_i).to_i
  end

  def quantity_on_invoice_in_bundle
    (quantity_on_invoice.to_i / bundle_quantity.to_i).to_i
  end

  def shipped_packs
    return 0 if vendoritem.blank? || bundle_quantity.to_i == 0
    (received_quantity.to_i / bundle_quantity.to_i )
  end

  def confirmed_cost
    confirmed_qty * cost
  end

  def confiremd_pack_qty
    (confirmed_qty / bundle_quantity).to_i
  end

  def received_cost
    received_quantity * cost
  end

  def remained
    order_quantity.to_i - received_quantity
  end

  def quantity_available_for_shipment
    (order_quantity / bundle_quantity).to_i - in_shipment_quantity
  end

  def fee_per_label(box_label)
    if vendoritem.seller_sku.nil?
      return ''
    end
    if vendoritem.seller_sku.is_type_of_prep(box_label) == "Yes"
      case box_label
      when "Labeling"
        (shipped_packs * LABELING_CHARGES).round(2)
      when "Bubble"
        (shipped_packs * BUBBLE_CHARGES).round(2)
      when "Polybag"
        (shipped_packs * POLYBAG_CHARGES).round(2)
      when "Bundle"
        (shipped_packs * 0.79).round(2)
      when "Box"
        BOX_CHARGES
      else
        0
      end
    else
      0
    end
  end

  def labeling_fee
    fee_per_label("Labeling")
  end

  def bubble_fee
    fee_per_label("Bubble")
  end

  def polybag_fee
    fee_per_label("Polybag")
  end

  def bundle_fee
    fee_per_label("Bundle")
  end

  def box_fee
    fee_per_label("Box")
  end

  def bundle_cost
    [bundle_quantity.to_i, 1].max * cost
  end

  def are_images_exist
    work_orders.joins(:images).exists?
  end

  def as_json(options={all_info: false, pending_po_index__not_required: false, list_pending: false})
    super.except("created_at", "updated_at", "status_date").tap do |hash|
      if options[:list_pending]
        hash["missing"] = missing
        hash["created_at"] = created_at.strftime("%B %d, %Y")
        hash["pending_po_index"] = {po_code: pending_po_index.po_code, customer_code: pending_po_index.customer_code,  po_name: pending_po_index.po_name, order_id: pending_po_index.order_id}
        hash["vendoritem"] = {
          id: vendoritem.id,
          asin: vendoritem.asin.presence || vendoritem.try(:vendorasin).try(:asin),
          upc: vendoritem.upc,
          vendor_sku: vendoritem.vendorsku,
          vendortitle: vendoritem.vendortitle,
          vendor: {name: vendoritem.vendor.name},
          vendorasin: {
            name: vendoritem.try(:vendorasin).name,
            small_image: vendoritem.try(:vendorasin).small_image,
            upc: vendoritem.try(:vendorasin).upc,
            dm_status: vendoritem.try(:vendorasin).dm_status,
            dm_message: vendoritem.try(:vendorasin).dm_message,
            packagelength: vendoritem.try(:vendorasin).packagelength,
            packageweight: vendoritem.try(:vendorasin).packageweight,
            packagewidth: vendoritem.try(:vendorasin).packagewidth,
            packageheight: vendoritem.try(:vendorasin).packageheight,
          },
          seller_sku: {
            item_name: vendoritem.try(:seller_sku).item_name,
            sku: vendoritem.try(:seller_sku).sku,
            sku_status: vendoritem.try(:seller_sku).sku_status,
            stranded: vendoritem.try(:seller_sku).stranded,
            fnsku: vendoritem.try(:seller_sku).fnsku,
            prepinstruction: vendoritem.try(:seller_sku).prepinstruction,
            item_condition: vendoritem.try(:seller_sku).item_condition,
            user_id: vendoritem.try(:seller_sku).user_id,
            small_light: vendoritem.try(:seller_sku).try(:small_light).nil? ? false : vendoritem.try(:seller_sku).try(:small_light),
            variety_pack: vendoritem.try(:seller_sku).try(:variety_pack).nil? ? false : vendoritem.try(:seller_sku).try(:variety_pack),
            user: {full_name: vendoritem.try(:seller_sku).try(:user).try(:full_name) }
          }
        }
        next
      end
      hash["remained"] = remained
      hash["quantity_available_for_shipment"] = quantity_available_for_shipment
      hash["created_at"] = created_at.strftime("%B %d, %Y")
      hash["datatype"] = "pending_po_item"
      hash["stage_status"] = ""
      hash["shipment_id"] = ""
      hash["pending_po_index"] = pending_po_index unless options[:pending_po_index__not_required]
      hash["inbound_shipment_items"] = inbound_shipment_items.as_json
      hash["inbound_shipplan_items"] = inbound_shipplan_items
      hash["vendoritem"] = vendoritem if options[:all_info]
      next unless options[:all_info]
      next unless vendoritem
      hash["sku"] = vendoritem.sellersku
      hash["vendortitle"] = vendoritem.title
      hash["asin"] = vendoritem&.vendorasin&.asin
      hash["vendor_sku"] = vendoritem.vendorsku
      hash["upc"] = vendoritem.upc
      hash["sales_rank"] = vendoritem.vendorasin&.salesrank
      hash["profit"] = profit - ship_fee_bundle_cost #not final
      hash["margin"] = margin #not_final
      hash["buy_box_price"] = buy_box_price
      hash["fba_fee"] = vendoritem.vendorasin&.fbafee
      hash["commission_pct"] = vendoritem.vendorasin&.commissionpct
      hash["commissiion_fee"] = vendoritem.vendorasin&.commissiionfee
      hash["total_offers"] = vendoritem.vendorasin&.totaloffers
      hash["fba_offers"] = vendoritem.vendorasin&.fbaoffers
      hash["fbm_offers"] = vendoritem.vendorasin&.fbmoffers
      hash["item_id"] = vendoritem_id
      hash["cost"] = cost
      hash["bundle_quantity"] = bundle_quantity
      hash["bundle_cost"] = bundle_cost
      hash["order_cost"] = order_cost
      hash["invoice_cost"] = invoice_cost
      hash["confirmed_cost"] = confirmed_cost
      hash["confiremd_pack_qty"] = confiremd_pack_qty
      hash["missing"] = missing
      hash["storage_fee"] = vendoritem.vendorasin&.month_wise_storage_fee
      hash["variable_closing_fee"] = vendoritem.vendorasin&.variableclosingfee
      hash["lebeling_fee"] = labeling_fee
      hash["bubble_fee"] = bubble_fee
      hash["polybag_fee"] = polybag_fee
      hash["bundle_fee"] = bundle_fee
      hash["box_fee"] = box_fee
      hash["package_quantity"] = vendoritem.vendorasin&.packagequantity
      hash["prep_fee_estimate"] = vendoritem.prep_fee.to_f.round(2)
      hash["sku_status"] = vendoritem.try(:seller_sku).try(:sku_status)
      hash["vendor"] = vendoritem.vendor.name
      hash["customer"] = vendoritem.vendor.user.full_name
      hash["sales_per_month"] = vendoritem.vendorasin&.salespermonth
      hash["vendorasin_id"] = vendoritem.vendorasin_id
      hash["product_groups_id"] = vendoritem.vendorasin&.product_groups_id
      hash["order_quantity"] = order_quantity
      hash["shipped_packs"] = shipped_packs
      hash["shipped_to_amz"] = shipped_to_amz
      hash["shipped_to_amz_in_units"] = shipped_to_amz_in_units
      hash["warehouse_received_quantity"] = warehouse_received_quantity
      hash["warehouse_received_quantity_in_units"] = warehouse_received_quantity_in_units
      hash["warehouse_received_cost_in_units"] = warehouse_received_cost_in_units
      hash["warehouse_pending_quantity"] = warehouse_pending_quantity
      hash["warehouse_pending_quantity_in_units"] = warehouse_pending_quantity_in_units
      hash["amz_received_quantity"] = amz_received_quantity
      hash["amz_received_quantity_in_units"] = amz_received_quantity_in_units
      hash["bundle_margin"] = bundle_margin
      hash["bundle_profit"] = bundle_profit
    end
  end

  def quantity_present_in_location_items
    location_items.sum(&:sellable_quantity)
  end

  def remaining_qunatity
    order_quantity - location_items.sum(&:sellable_quantity)
  end

  def get_current_distro_user
    pending_po_index.distro_user_id.present? ? User.find(pending_po_index.distro_user_id) : pending_po_index.vendor.user
  end

  def available_quantity
    current_user_for_method = get_current_distro_user

    location_items_join_storeditem_vendorasin = current_user_for_method.location_items.joins(storeditem: :vendorasin)
    location_items = location_items_join_storeditem_vendorasin.joins(:pending_po).where(user_id: current_user_for_method.id, pending_pos: {vendorsku: vendorsku}).where("sellable_quantity > ?", 0) unless vendorsku.blank?
    location_items = location_items_join_storeditem_vendorasin.where(user_id: current_user_for_method.id).where("vendorasins.asin = ?", vendorasin&.asin).where("sellable_quantity > ?", 0) if location_items.blank?
    return 0 if location_items.blank?

    sellable_quantity = 0
    location_items.each do |location_item|
      quantity = location_item.sellable_quantity.to_i - (location_item.sellable_quantity.to_i % bundle_quantity)
      sellable_quantity += quantity
    end
    return 0 if sellable_quantity.zero?

    sellable_quantity > order_quantity ? order_quantity : sellable_quantity
  end

  def vendorsku
    super.presence || vendoritem&.vendorsku
  end

  def profit
    return (buy_box_price.to_f - cost.to_f * bundle_quantity.to_i - ship_fee.to_f - fbafee.to_f - prep_fee.to_f - commissiionfee.to_f - storage_fee.to_f).to_f.round(2)
  end

  def margin
    if vendoritem.vendorasin.nil? || buy_box_price.nil? || cost.nil? || vendoritem.vendorasin.fbafee.nil?
      return 0
    else
      return (profit / cost / [bundle_quantity.to_i, 1].max * 100).to_f.round(2)
    end
  end

  def bundle_profit
    (buy_box_price.to_f - vendoritem.cost.to_f * bundle_quantity.to_i - ship_fee_bundle_cost - fbafee.to_f - prep_fee.to_f - commissiionfee.to_f - storage_fee.to_f).to_f.round(2)
  end

  def ship_fee_bundle_cost
    ship_fee.to_f * [bundle_quantity.to_i, 1].max
  end

  def bundle_margin
    if vendoritem.vendorasin.nil? || buy_box_price.nil? || vendoritem.cost.nil? || vendoritem.vendorasin.fbafee.nil?
      return 0
    else
      return (bundle_profit / vendoritem.cost / [bundle_quantity.to_i, 1].max * 100).to_f.round(2)
    end
  end

  def status_date_string
    status == "Backorder" || status == "Confirmed"? status_date&.strftime("%B %d, %Y") : ""
  end

  def invoice_names
    invoice_str = ""
    invoices.each do |i|
      invoice_str = invoice_str + "#{i.invoice_name}, "
    end
    invoice_str.chomp(", ")
  end

  def missing
    [(quantity_on_invoice || order_quantity.to_i) - received_quantity, 0].max
  end

  def self.number_compare(op, value, field)
    if field == 'profit'
      where("(pending_pos.buy_box_price-pending_pos.cost*packcount-vendorasins.fbafee) #{op} #{value}")
    elsif field == 'margin'
      where("(pending_pos.buy_box_price-pending_pos.cost*packcount-vendorasins.fbafee)/pending_pos.cost*100 #{op} #{value}")
    else
      where("#{field} #{op} #{value}")
    end
  end

  def warehouse_invoiced_costs
    warehouse_invoiced_qty * warehouse_invoiced_unit_cost
  end

  def self.status_list
    [
      {'name'=>'', 'value' => ""},
      {'name'=>'Backorder', 'value' => "Backorder"},
      {'name'=>'Mismatch', 'value' => "Mismatch"},
      {'name'=>'Confirmed', 'value' => "Confirmed"},
      {'name'=>'Discontinued', 'value' => "Discontinued"},
      {'name'=>'Completed', 'value' => "Completed"},
      {'name'=>'Cancelled', 'value' => "Cancelled"},
    ]
  end

  def staging_inventory
    super || build_staging_inventory
  end

  def update_staging_inventory(box_qty, case_qty)
    if location_item.blank? && staging_inventory
      staging_inventory.quantity +=  (box_qty * case_qty)
      staging_inventory.vendoritem_id = vendoritem.id
      staging_inventory.save
    end
  end

  def ppo_box_qty
    case_quantity.to_i > 0 ? order_quantity.to_i/case_quantity.to_i : 0
  end

  def bundles
    (order_quantity && bundle_quantity) ? (order_quantity.to_i%bundle_quantity.to_i) : 0
  end

  def boxes
    (order_quantity && case_quantity) ? (order_quantity.to_i%case_quantity.to_i) : 0
  end

  def packs
    (case_quantity && bundle_quantity && case_quantity > 1) ?  (case_quantity.to_i%bundle_quantity.to_i) : 0
  end

  def warehouse
    pending_po_index.warehouse
  end

  def warehouse_received_quantity
    work_orders.by_new_flow.sum(&:received_quantity)
  end

  def warehouse_received_quantity_in_units
    work_orders.by_new_flow.sum(&:received_quantity_in_units)
  end

  def warehouse_received_cost_in_units
    work_orders.by_new_flow.sum(&:received_cost_in_units)
  end

  def warehouse_received_distro_cost_in_units
    work_orders.by_new_flow.sum(&:received_distro_cost_in_units)
  end

  def warehouse_pending_quantity
    in_shipment_quantity = work_orders.by_new_flow.joins(inbound_shipment_item: :inbound_shipment).where('inbound_shipments.shipment_status IN (?)', InboundShipment::WORKING_SHIPMENT_STATUSES).sum("in_shipment_quantity")
    workable_quantity = work_orders.by_new_flow.sum(&:workable_quantity)
    in_shipment_quantity + workable_quantity
  end

  def warehouse_pending_quantity_in_units
    in_shipment_quantity_in_units = work_orders.by_new_flow.joins(inbound_shipment_item: :inbound_shipment).where('inbound_shipments.shipment_status IN (?)', InboundShipment::WORKING_SHIPMENT_STATUSES).sum("in_shipment_quantity * ppo_bundle_quantity")
    workable_quantity_in_units = work_orders.by_new_flow.sum(&:workable_quantity_in_units)
    in_shipment_quantity_in_units + workable_quantity_in_units
  end

  def warehouse_pending_cost_in_units
    in_shipment_cost_in_units = work_orders.by_new_flow.joins(inbound_shipment_item: :inbound_shipment).where('inbound_shipments.shipment_status IN (?)', InboundShipment::WORKING_SHIPMENT_STATUSES).sum{|wo| (wo.in_shipment_quantity * wo.ppo_bundle_quantity * wo.workable.cost)}
    workable_cost_in_units = work_orders.by_new_flow.sum(&:workable_cost_in_units)
    in_shipment_cost_in_units + workable_cost_in_units
  end

  def work_orders_with_shipments
    work_orders.by_new_flow.joins(inbound_shipment_item: :inbound_shipment)
  end

  def shipped_to_amz
    work_orders_with_shipments.where('inbound_shipments.shipment_status IN (?)', InboundShipment::FINAL_SHIPMENT_STATUS).sum("in_shipment_quantity")
  end

  def shipped_to_amz_for_recon
    work_orders_with_shipments.where('inbound_shipments.shipment_status IN (?)', InboundShipment::FINAL_SHIPMENT_STATUS).sum("in_shipment_quantity * ppo_bundle_quantity") / bundle_quantity
  end

  def shipped_to_amz_in_units
    work_orders_with_shipments.where('inbound_shipments.shipment_status IN (?)', InboundShipment::FINAL_SHIPMENT_STATUS).sum("in_shipment_quantity * ppo_bundle_quantity")
  end

  def shipped_to_amz_in_bundles
    work_orders_with_shipments.where('inbound_shipments.shipment_status IN (?)', InboundShipment::FINAL_SHIPMENT_STATUS).sum(&:in_shipment_quantity)
  end

  def shipped_to_amz_cost_in_units
    shipped_to_amz_in_units.to_i * cost
  end

  def shipped_to_amz_distro_cost_in_units
    shipped_to_amz_in_units.to_i * distro_cost.to_f
  end

  def amz_received_quantity
    work_orders.by_new_flow.joins(:inbound_shipment_item).uniq.sum("inbound_shipment_items.quantity_received")
  end

  def amz_received_quantity_in_units
    work_orders.by_new_flow.joins(:inbound_shipment_item).uniq.sum("inbound_shipment_items.quantity_received * outbound_shipments.ppo_bundle_quantity")
  end

  def missing_inventory_from_amz
    amz_received_quantity - vendoritem&.seller_sku&.quantity_in_inventory.to_i - total_sold_in_bundle.to_i
  end

  def missing_inventory_from_amz_with_cost
    missing_inventory_from_amz * bundle_cost
  end

  def missing_inventory_from_amz_with_sales_price
    missing_inventory_from_amz * vendoritem&.seller_sku&.price
  end

  def total_sold_in_bundle
    work_orders.by_new_flow.sum(&:sold_quantity)
  end

  def total_sold_cost
    work_orders.by_new_flow.sum{|work_order| work_order.sold_quantity * work_order.ppo_bundle_quantity * cost}
  end

  def total_sales_amount
    work_orders.by_new_flow.sum{|work_order| work_order.sold_quantity * vendoritem.seller_sku.price}
  end

  def amz_received_cost_in_units
    amz_received_quantity_in_units.to_i * cost
  end

  def amz_received_distro_cost_in_units
    amz_received_quantity_in_units.to_i * distro_cost.to_f
  end

  def self.stats(ids)
    ppos = where(id: ids).includes(:work_orders)
    {
      order_quantity: ppos.sum(:order_quantity),
      order_cost: ppos.sum("order_quantity * pending_pos.cost").to_f,
      quantity_on_invoice: ppos.sum(:quantity_on_invoice),
      cost_on_invoice: ppos.sum("quantity_on_invoice * pending_pos.cost").to_f,
      warehouse_received_quantity: ppos.sum(&:warehouse_received_quantity_in_units),
      warehouse_received_cost: ppos.sum(&:warehouse_received_cost_in_units).to_f,
      shipped_to_amz_quantity: ppos.sum(&:shipped_to_amz_in_units),
      shipped_to_amz_cost: ppos.sum(&:shipped_to_amz_cost_in_units).to_f,
      warehouse_pending_quantity: ppos.sum(&:warehouse_pending_quantity_in_units),
      warehouse_pending_cost: ppos.sum(&:warehouse_pending_cost_in_units).to_f,
      amz_received_quantity: ppos.sum(&:amz_received_quantity_in_units),
      amz_received_cost: ppos.sum(&:amz_received_cost_in_units).to_f,
      reimbursed_quantity: ppos.sum(:reimbursed),
      reimbursed_cost: ppos.sum("reimbursed * pending_pos.cost").to_f
    }
  end

  def price
    vendoritem&.seller_sku&.price.to_f / [bundle_quantity, 1].max
  end

  def quantity_in_storage
    location_items.sum(&:total_quantity)
  end

  def export_for_xlsx
    return if vendoritem.blank? || vendoritem.vendorasin.blank?

    {
      "SKU Status" => vendoritem.seller_sku.sku_status,
      "INVOICE NUMBER" => (invoice_number || "N/A").to_s, "CREDIT CHARGE" => pending_po_index&.credit_charge,
      "Date" => created_at, "PO#" => pending_po_index.po_code,
      "Vendor" => vendoritem.vendor.name, "Item ID" => id,
      "Item name" => vendoritem.title, "Seller SKU" => vendoritem.seller_sku.sku,
      "ASIN" => vendoritem.vendorasin.asin, "VendorSKU" => vendoritem.vendorsku,
      "Unit Price" => cost, "Bundle" => bundle_quantity,
      "Total order QTY" => order_quantity,
      "Total order QTY in Bundles" => order_quantity_in_bundle,
      "Total On Invoice QTY" => quantity_on_invoice,
      "Total On Invoice QTY in Bundles" => quantity_on_invoice_in_bundle,
      "Total Units Received To Warehouse" => warehouse_received_quantity_in_units,
      "Vendor Missing Units" => quantity_on_invoice.to_f - warehouse_received_quantity_in_units.to_f,
      "Vendor Missing Total Price" => (quantity_on_invoice.to_f - warehouse_received_quantity_in_units.to_f) * cost,
      "Corrective action" => corrective_action,
      "Total Units shipped to amazon" => shipped_to_amz_in_units,
      "Bundles shipped to Amazon" => shipped_to_amz_for_recon,
      "Warehouse Missing Units" => warehouse_received_quantity_in_units - shipped_to_amz_in_units,
      "Warehouse Mising Total Price" => (warehouse_received_quantity_in_units - shipped_to_amz_in_units) * cost,
      "FBA SHIPMENT #" => work_orders_with_shipments.pluck("inbound_shipments.shipment_id").uniq.join(","),
      "Total Units Received to Amazon" => amz_received_quantity_in_units,
      "Bundles Received to Amazon" => amz_received_quantity,
      "Missing at Amazon " => shipped_to_amz_in_units - amz_received_quantity_in_units,
      "Amazon Total Price" => (shipped_to_amz_in_units - amz_received_quantity_in_units) * cost,
      "Corrective action " => amazon_corrective_actions,
      "Shipment Status " => work_orders_with_shipments.pluck("inbound_shipments.shipment_status").uniq.join(","),
      "NOTES" => notes, "Storage Units" => quantity_in_storage,
      "Vendor Credit" => vendor_credit,
      "Amazon Credit" => reimbursed.to_f,
      "order total" => order_cost,
      "invoice total" => quantity_on_invoice.to_f * cost,
      "received total" => warehouse_received_quantity_in_units * cost,
      "shipped total" => shipped_to_amz_in_units * cost,
      "amazon total" => amz_received_quantity_in_units * cost,
      "Storage total" => quantity_in_storage * cost,
      "prep fee" => total_prep_fee_for_recon,
      "shipping fee" => total_shipping_fee_for_recon,
      "amazon fee" => total_amazon_fee_for_recon,
      "total inventory in bundle" => vendoritem.seller_sku.quantity_in_inventory,
      "total inventory cost" => vendoritem.seller_sku.inventory_cost,
      "total inventory with sales_price" => vendoritem.seller_sku.inventory_price,
      "missing inventroy from amazon" => missing_inventory_from_amz,
      "missing inventroy from amazon with cost" => missing_inventory_from_amz_with_cost,
      "missing inventroy from amazon with sales price" => missing_inventory_from_amz_with_sales_price
    }
  end

  def invoice_numbers_data
    {
      "invoice #" => invoice_number,
      "total_order_quantity" => order_quantity,
      "total_order_quantity_cost" => order_quantity * cost,
      "total_quantity_received_in_warehouse" => warehouse_received_quantity_in_units,
      "total_quantity_received_in_warehouse_cost" => warehouse_received_quantity_in_units * cost
    }
  end

  def total_prep_fee_for_recon
    work_orders.by_new_flow.sum(&:sold_quantity) * prep_fee.to_f
  end

  def total_amazon_fee_for_recon
    work_orders.by_new_flow.sum(&:sold_quantity) * (fbafee.to_f + storage_fee.to_f + commissiionfee.to_f)
  end

  def total_shipping_fee_for_recon
    work_orders.by_new_flow.sum(&:sold_quantity) * 0.3
  end

end
