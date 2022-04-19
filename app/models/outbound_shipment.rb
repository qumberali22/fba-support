# == Schema Information
#
# Table name: outbound_shipments
#
#  id                       :integer          not null, primary key
#  box_qty                  :integer          default(1)
#  show_case_qty            :integer          default(0)
#  case_qty                 :integer          default(1)
#  expired_date             :date
#  received_date            :date
#  case                     :boolean          default(TRUE)
#  created_at               :datetime         not null
#  updated_at               :datetime         not null
#  pending_po_id            :integer
#  bagger                   :boolean          default(FALSE), not null
#  stage_status             :string(255)      default("RECEIVED")
#  shipment_id              :string(255)
#  boxed_quantity           :integer          default(0)
#  workable_type            :string(255)
#  workable_id              :integer
#  working_quantity         :integer          default(0)
#  working_status           :string(255)
#  vendoritem_id            :integer
#  loose_box                :boolean          default(FALSE)
#  cost                     :float(24)
#  inbound_shipment_item_id :integer
#  in_shipment_quantity     :integer          default(0)
#  work_order_detail_id     :integer
#  by_new_flow              :boolean          default(FALSE)
#  on_create_box_status     :string(255)
#  label_index              :integer
#  ppo_bundle_quantity      :integer          default(1)
#  removed_from_belt        :integer          default(0)
#  removal_label_status     :string(255)
#  receiver_id              :integer
#  printed_labels_count     :integer          default(0)
#  po_name                  :string(255)
#  order_id                 :string(255)
#  removed_quantity         :integer          default(0)
#  location_item_id         :integer
#  sold_quantity            :integer          default(0)
#
# Indexes
#
#  index_outbound_shipments_on_inbound_shipment_item_id       (inbound_shipment_item_id)
#  index_outbound_shipments_on_pending_po_id                  (pending_po_id)
#  index_outbound_shipments_on_vendoritem_id                  (vendoritem_id)
#  index_outbound_shipments_on_workable_type_and_workable_id  (workable_type,workable_id)
#

class OutboundShipment < ApplicationRecord
    belongs_to :workable, polymorphic: true
    has_one :self_reference, class_name: 'OutboundShipment', foreign_key: :id
    has_one :workable_pending_po, through: :self_reference, source: :workable, source_type: 'PendingPo'
    belongs_to :pending_po
    belongs_to :vendoritem
    has_many   :inbound_shipplan_items, dependent: :delete_all
    belongs_to :inbound_shipment_item
    belongs_to :work_order_detail
    has_many   :outbound_shipmemt_packages
    has_many   :packages, through: :outbound_shipmemt_packages
    has_many :images
    has_one  :location_item, dependent: :destroy
    accepts_nested_attributes_for :images, allow_destroy: true
    belongs_to :receiver, class_name: "User", foreign_key: "receiver_id"

    after_update :update_storage
    # after_destroy :re_sync_quantity

    scope :search_fnsku, ->(fnsku) {joins(:pending_po).joins("INNER JOIN vendoritems on pending_pos.vendoritem_id = vendoritems.id").joins("INNER JOIN seller_skus on vendoritems.seller_sku_id = seller_skus.id").where('seller_skus.fnsku LIKE ?', "%#{fnsku}%")}

    scope :search_shipment_sku, ->(shipment_id, sku) {joins(:pending_po).joins("INNER JOIN vendoritems on pending_pos.vendoritem_id = vendoritems.id").joins("INNER JOIN seller_skus on vendoritems.seller_sku_id = seller_skus.id").where('seller_skus.sku = ? AND outbound_shipments.shipment_id = ?', sku, shipment_id)}

    scope :search_bagger, ->(search) {joins(:pending_po).joins("INNER JOIN vendoritems on pending_pos.vendoritem_id = vendoritems.id").joins("INNER JOIN seller_skus on vendoritems.seller_sku_id = seller_skus.id").where('outbound_shipments.bagger = 1').where('seller_skus.fnsku LIKE ? or seller_skus.sku = ? ', "%#{search}%", "%#{search}%")}

    scope :search_exact_fnsku, ->(fnsku) {joins(:pending_po).joins("INNER JOIN vendoritems on pending_pos.vendoritem_id = vendoritems.id").joins("INNER JOIN seller_skus on vendoritems.seller_sku_id = seller_skus.id").where('seller_skus.fnsku = :fnsku OR seller_skus.sku = :fnsku', fnsku: "#{fnsku}")}

    scope :wo_search_exact_fnsku, ->(fnsku) {joins(:pending_po).joins("INNER JOIN vendoritems on pending_pos.vendoritem_id = vendoritems.id").joins("INNER JOIN seller_skus on vendoritems.seller_sku_id = seller_skus.id").where('seller_skus.fnsku = :fnsku OR seller_skus.sku = :fnsku', fnsku: "#{fnsku}")}

    scope :wo_search_bagger, ->(search) {joins(:vendoritem).joins("INNER JOIN seller_skus on vendoritems.seller_sku_id = seller_skus.id").where('outbound_shipments.bagger = 1').where('seller_skus.fnsku LIKE ? or seller_skus.sku = ? ', "%#{search}%", "%#{search}%")}
    scope :location_items, -> {where(workable_type: "LocationItem").or(where.not(location_item_id: nil))}

    scope :with_shipment, -> {joins(inbound_shipment_item: :inbound_shipment).where.not(shipment_id: nil).where(inbound_shipments: {shipment_status: InboundShipment::FINAL_SHIPMENT_STATUS})}
    scope :by_new_flow, ->{ where(by_new_flow: true)}
    scope :by_old_flow, ->{ where(by_new_flow: false)}

    scope :today, -> {where("created_at >= ? AND created_at <= ?", Date.current.beginning_of_day, Date.current.end_of_day)}
    scope :with_working_shipments, -> { joins(inbound_shipment_item: :inbound_shipment).where.not(shipment_id: nil).where(inbound_shipments: {shipment_status: "WORKING"}) }

    def shipplan_creatable
      if stage_status == "SHIPMENT"
        false
      else
        true
      end
    end

    def bundle_quantity
      ppo_bundle_quantity
    end

    def received_quantity
      loose_box ? working_quantity : box_qty * case_qty
    end

    def received_quantity_in_units
      received_quantity * bundle_quantity
    end

  def received_quantity_cost
    received_quantity_in_units * workable.cost
  end

    def received_cost_in_units## pick cost from pending_po, this is only for pending_pos_stats, otherwise cost should be from work_orders(this model)
      received_quantity_in_units * workable.cost
    end

    def received_distro_cost_in_units## pick distro cost from pending_po, this is only for pending_pos_stats, otherwise cost should be from work_orders(this model)
      received_quantity_in_units * (workable.distro_cost.to_f)
    end

    def workable_quantity
      if work_order_detail
        work_order_detail.received_quantity - work_order_detail.in_shipment_quantity
      else
        received_quantity - in_shipment_quantity
      end
    end

    def workable_quantity_in_units
      workable_quantity * bundle_quantity
    end

    def workable_cost_in_units## pick cost from pending_po, this is only for pending_pos_stats, otherwise cost should be from work_orders(this model)
      workable_quantity * bundle_quantity * workable.cost
    end

    def received_quantity_pack
      (received_quantity / bundle_quantity).to_i
    end

    def update_pending_po_receive(changed_qty)
        self.pending_po.received_quantity = self.pending_po.received_quantity + (changed_qty * self.case_qty / bundle_quantity).to_i
        self.pending_po.save
    end

    def wo_update_pending_po_receive(changed_qty)
      if workable_type == 'PendingPo'
        workable.received_quantity = workable.received_quantity + (changed_qty * self.case_qty / bundle_quantity).to_i
        workable.save
      end
    end

    def sync_back_workable_quantity
      if workable_type == 'PendingPo'
        workable.received_quantity -= (received_quantity * ppo_bundle_quantity.to_i)
        workable.save
      end
    end

    def update_staging_receive(changed_qty)
    end

    def bundle_quantity
      ppo_bundle_quantity
    end

    def as_json(options = {list_work_order: false})
        super.except("updated_at").tap do |hash|
            # hash["pending_po"] = pending_po
            # hash["pending_po_index"] = pending_po.pending_po_index
            # hash["vendoritem"] = pending_po.vendoritem


            # hash["mispick_qty"] = pending_po.mispick_qty
            # hash["damaged_qty"] = pending_po.damaged_qty
            # hash["confirmed_qty"] = pending_po.confirmed_qty
            # hash["order_quantity"] = pending_po.order_quantity
            hash["received_quantity"] = received_quantity
            hash["workable_quantity"] = workable_quantity
            hash["in_shipment_quantity"] = in_shipment_quantity
            hash["images"] = images
            hash["work_order_detail"] =  work_order_detail
            hash["location_item"] =  location_item_id.present? ? LocationItem.find_by(id: location_item_id) : location_item
            hash["received_by"] = receiver
            hash["workable"] = (workable.class.name == "PendingPo") ? { hold_for_pictures: workable.hold_for_pictures, cost: workable.cost, warehouse_paid: workable.warehouse_paid, warehouse_invoiced_unit_cost: workable.warehouse_invoiced_unit_cost, stage_status: workable.status, pending_po_index: {po_code: workable.pending_po_index.po_code, po_code: workable.pending_po_index.po_name} } : workable
            if options[:list_work_order]
              hash["vendoritem"] = {
                id: vendoritem.id,
                asin: vendoritem.asin.presence || vendoritem.try(:vendorasin).try(:asin),
                upc: vendoritem.upc,
                vendorsku: vendoritem.vendorsku,
                vendortitle: vendoritem.vendortitle,
                vendor: vendoritem.vendor.name,
                vendorasin: {
                  name: vendoritem.try(:vendorasin).name,
                  small_image: vendoritem.try(:vendorasin).small_image,
                  upc: vendoritem.try(:vendorasin).upc
                },
                seller_sku: {
                  item_name: vendoritem.try(:seller_sku).item_name,
                  sku: vendoritem.try(:seller_sku).sku,
                  sku_status: vendoritem.try(:seller_sku).sku_status,
                  stranded: vendoritem.try(:seller_sku).stranded,
                  fnsku: vendoritem.try(:seller_sku).fnsku,
                  prepinstruction: vendoritem.try(:seller_sku).prepinstruction,
                  item_condition: vendoritem.try(:seller_sku).item_condition,
                  user_id: vendoritem&.seller_sku&.user&.id,
                  recent_vendor: {user: {full_name: vendoritem&.seller_sku&.recent_vendor&.user&.full_name} },
                  user: {full_name: vendoritem&.seller_sku&.user&.full_name }
                },
                vendor_obj: {user: {full_name: vendoritem&.seller_sku&.user&.full_name, company: {name: vendoritem.try(:seller_sku).try(:user).try(:company).try(:name) } } }
              }
              if inbound_shipment_item
                inbound_shipment = inbound_shipment_item.inbound_shipment
                hash["inbound_shipment_item"] =  {
                  inbound_shipment: {
                    shipment_id: inbound_shipment.shipment_id,
                    shipment_name: inbound_shipment.shipment_name,
                    destination_fulfillment_center_id: inbound_shipment.destination_fulfillment_center_id,
                    status: inbound_shipment.shipment_status,
                    locations: inbound_shipment.shipment_locations
                  }
                }
              end
              next
            end
            hash["inbound_shipment_item"] = inbound_shipment_item.as_json(current_user: options[:current_user])
            hash["vendoritem"] = vendoritem ? vendoritem : pending_po.vendoritem
            hash["shipped_packs"] = received_quantity_pack
            hash["boxable_quantity"] = boxable_quantity
            hash["bundle_quantity"] = bundle_quantity
            hash["datatype"] =  'stage_item'
            # hash["item_id"] =  pending_po.vendoritem.id

            hash["warehouse"] = receiver&.warehouse
        end

    end

    def boxable_quantity
      [received_quantity - boxed_quantity, 0].max
    end

    def self.pending_box_info search_term
      fnskus = OutboundShipment.make_fnsku_array search_term
      data_array = []
      fnskus.each do |fnsku|
        shipments = JSON.parse(OutboundShipment.all.search_exact_fnsku(fnsku).to_json)
        next if shipments.count == 0
        shipments.each do |shipment|
            outbound_shipment = OutboundShipment.find_by(id: shipment["id"])
            next if outbound_shipment.shipment_id.nil?
            # next if (data_array.select{|elem| elem[:asin] == shipment["vendoritem"]["asin"] }) != []
            data_array << {
                          id: shipment["id"],
                          shipment_id: shipment["shipment_id"].presence || "No Shipment Assosiated!",
                          asin: shipment["vendoritem"]["asin"],
                          box_qty: outbound_shipment.box_qty,
                          case_qty: outbound_shipment.case_qty,
                          boxable_quantity: outbound_shipment.boxable_quantity,
                          received_quantity: shipment["received_quantity"],
                          packed_quantity: outbound_shipment.bundle_quantity,
                          case_quantity: shipment["shipped_packs"],
                          vendor: shipment["vendoritem"]["vendor"],
                          vendoritem: shipment["vendoritem"]}
        end
      end
      data_array
    end

    def self.wo_pending_box_info search_term
      fnskus = OutboundShipment.make_fnsku_array search_term
      data_array = []
      fnskus.each do |fnsku|
        shipments = JSON.parse(OutboundShipment.all.wo_search_exact_fnsku(fnsku).to_json)
        next if shipments.count == 0
        shipments.each do |shipment|
            outbound_shipment = OutboundShipment.find_by(id: shipment["id"])
            next if outbound_shipment.shipment_id.nil?
            # next if (data_array.select{|elem| elem[:asin] == shipment["vendoritem"]["asin"] }) != []
            data_array << {
                          id: shipment["id"],
                          shipment_id: shipment["shipment_id"].presence || "No Shipment Assosiated!",
                          asin: shipment["vendoritem"]["asin"],
                          box_qty: outbound_shipment.box_qty,
                          case_qty: outbound_shipment.case_qty,
                          boxable_quantity: outbound_shipment.boxable_quantity,
                          received_quantity: shipment["received_quantity"],
                          packed_quantity: outbound_shipment.bundle_quantity,
                          case_quantity: shipment["shipped_packs"],
                          vendor: shipment["vendoritem"]["vendor"],
                          vendoritem: shipment["vendoritem"]}
        end
      end
      data_array
    end

    def self.make_fnsku_array fnskus
        formatted_fnsku = fnskus.gsub(/\s+/, "").split(",")
    end

  def update_storage
    if (stage_status == "SHIPMENT") && (stage_status_changed? || in_shipment_quantity_changed?)
      if workable_type == "LocationItem" || location_item_id.present?
        shipment_quantity = 0
        sellable_quantity = workable.sellable_quantity
        staging_quantity = workable.staging_quantity
        if stage_status_changed?
          shipment_quantity = (in_shipment_quantity * ppo_bundle_quantity).to_i > staging_quantity ? staging_quantity : (in_shipment_quantity * ppo_bundle_quantity)
        elsif in_shipment_quantity_changed? && (in_shipment_quantity_was < in_shipment_quantity)
          changed_qty = (in_shipment_quantity_was - in_shipment_quantity).abs
          shipment_quantity = (changed_qty.to_i * ppo_bundle_quantity) > staging_quantity ? staging_quantity : (changed_qty.to_i * ppo_bundle_quantity)
        end
        # sellable_quantity = sellable_quantity - shipment_quantity
        staging_quantity = (staging_quantity - shipment_quantity)
        workable.update(staging_quantity:  (staging_quantity < 0) ? 0 : staging_quantity)
      end
      update_columns(working_status: 'Completed')
    end
  end

  def sync_quantities_on_update_shipment_item(shipment_item, quantity)
    increased_quantity = (in_shipment_quantity - quantity).abs
    shipment_item.quantity_shipped += increased_quantity
    shipment_item.save

    if loose_box
      per_uniq_cost = cost/working_quantity
      update(working_quantity: (working_quantity + increased_quantity), cost: ((working_quantity + increased_quantity) * per_uniq_cost))
    else
      per_uniq_cost = cost/(box_qty * case_qty)
      update(box_qty: (box_qty + (increased_quantity/case_qty)))
      update(cost: (working_quantity * per_uniq_cost))
    end
    update_box_status(OutboundShipment.find_by_id(work_order_detail.original_work_order_ref), quantity)

    self.in_shipment_quantity += increased_quantity
    save

    work_order_detail.update(in_shipment_quantity: (work_order_detail.in_shipment_quantity + increased_quantity))
  end

  def sync_quantities_on_create_shipment(shipment, is_item, wo_detail, shipments_count, current_user)
    if workable_type == "PendingPo"
      @po_name = workable.pending_po_index.po_code || workable.pending_po_index.po_name
      @order_id = workable.order_id
    end
    if loose_box
      new_wo = is_item.outbound_shipments.create(box_qty: is_item.quantity_shipped, show_case_qty: 1, expired_date: expired_date, workable_id: workable_id, workable_type: workable_type, vendoritem_id: vendoritem_id, work_order_detail_id: wo_detail.id, in_shipment_quantity: is_item.quantity_shipped, loose_box: loose_box, by_new_flow: true, shipment_id: is_item.inbound_shipment.shipment_id, on_create_box_status: on_create_box_status, ppo_bundle_quantity: ppo_bundle_quantity, receiver_id: current_user.id, po_name: @po_name, order_id: @order_id)
      per_uniq_cost = cost/working_quantity
      new_wo.update(working_quantity: is_item.quantity_shipped, cost: is_item.quantity_shipped * per_uniq_cost)
    else
      new_box_qty = is_item.quantity_shipped/case_qty
      new_wo = is_item.outbound_shipments.create(box_qty: new_box_qty, case_qty: case_qty, show_case_qty: case_qty, expired_date: expired_date, workable_id: workable_id, workable_type: workable_type, vendoritem_id: vendoritem_id, work_order_detail_id: wo_detail.id, in_shipment_quantity: is_item.quantity_shipped, loose_box: loose_box, by_new_flow: true, shipment_id: is_item.inbound_shipment.shipment_id, on_create_box_status: on_create_box_status, ppo_bundle_quantity: ppo_bundle_quantity, receiver_id: current_user.id, po_name: @po_name, order_id: @order_id)
      per_uniq_cost = cost/(box_qty * case_qty)
      new_wo.update(cost: (box_qty * case_qty) * per_uniq_cost)
    end
    new_wo.update(stage_status: "SHIPMENT")
    shipment[:work_order] = new_wo

    wo_detail.in_shipment_quantity += is_item.quantity_shipped
    wo_detail.save
    # new_wo.update_box_status(self, is_item.quantity_shipped) if (shipments_count == 1) && is_item.quantity_shipped == received_quantity
    loose_box ? self.working_quantity -= is_item.quantity_shipped : self.box_qty -= new_box_qty
    save
  end

  def update_box_status(original_work_order, updated_quantity)
    work_orders = OutboundShipment.where.not(shipment_id: nil).where(work_order_detail_id: self.work_order_detail.id)
    if on_create_box_status == "Complete" && loose_box && (work_orders.count == 1) && ((in_shipment_quantity + workable_quantity) == updated_quantity)
      per_uniq_cost = cost.to_f/(box_qty.to_i * case_qty.to_i)
      work_orders.last.update(loose_box: false, box_qty: original_work_order&.box_qty.to_i, case_qty: original_work_order&.case_qty.to_i, cost: (per_uniq_cost.to_f * (original_work_order&.box_qty.to_i * original_work_order&.case_qty.to_i)))
    end
  end

  def setup_label_index(shipment)
    work_orders_with_index = shipment.outbound_shipments.where.not(label_index: nil).order("label_index asc")
    start_and_end_indexes = []
    if work_orders_with_index.present?
      last_work_order = work_orders_with_index.last
      if label_index.present?
        start_and_end_indexes = [label_index, (label_index+box_qty)-1]
      else
        start_index = (work_orders_with_index.sum(:box_qty) + shipment.sid_label_count)
        update(label_index: start_index+1)
        start_and_end_indexes = [start_index + 1, start_index + box_qty]
      end
    else
      update(label_index: 1)
      start_and_end_indexes = [1, box_qty]
    end
    start_and_end_indexes
  end

  def box_label_index
    return nil if inbound_shipment_item.blank?

    index_data = if label_index.present?
                  { start_index: label_index.to_i, end_index: (label_index.to_i + box_qty.to_i) - 1 }
                else
                  { start_index: 1, end_index: box_qty }
                end
    box_numbers = if index_data.values.uniq.count == 1
                    "#{index_data[:start_index]}"
                  else
                    "#{index_data[:start_index]} - #{index_data[:end_index]}"
                  end
    box_numbers
  end

  def parse_frieght_date date_str
    Date.strptime(date_str, '%m/%d/%Y') rescue nil
  end

  def re_sync_quantity
    if workable_type == "LocationItem"
      returned_quantity = received_quantity * ppo_bundle_quantity
      workable.sellable_quantity = (workable.sellable_quantity + returned_quantity) if (stage_status == "SHIPMENT")
      workable.staging_quantity = ((workable.staging_quantity - returned_quantity) < 0) ? 0 : (workable.staging_quantity - returned_quantity) unless (stage_status == "SHIPMENT")
      workable.save
    elsif workable_type == "FbaRemovalShipment"
      workable.sellable_quantity = (workable.sellable_quantity + received_quantity)
      workable.save
    end
  end

  def self.mix_2d_removal_update(work_orders)
    work_orders.each do |work_order|
      wo = OutboundShipment.find(work_order[:id])
      new_qty = wo.removed_from_belt + work_order[:quantity].to_i
      wo.removed_from_belt = new_qty unless wo.removal_label_status = "HIDDEN"
      wo.removal_label_status = "HIDDEN" if new_qty >= wo.working_quantity
      wo.save
    end
    OutboundShipment.where(id: work_orders.pluck(:id))
  end

  def po_code
    workable&.pending_po_index&.po_code
  end

  def shipped_to_amazon_in_units
    in_shipment_quantity * ppo_bundle_quantity
  end

  def amazon_recieved_in_units
    amazon_recieved * ppo_bundle_quantity
  end

  def amazon_recieved
    inbound_shipment_item&.quantity_received.to_i
  end

  def in_shipment_quantity_for_recon
    (in_shipment_quantity * ppo_bundle_quantity) / workable&.bundle_quantity.to_i
  end

  def amazon_recieved_in_units_for_recon
    amazon_recieved * workable&.bundle_quantity.to_i
  end

    # def as_json(options={})
    # {
    #     id: id,
    #     box_qty: box_qty,

    #     asin: pending_po.vendoritem.vendorasin.asin,
    #     vendortitle: pending_po.vendoritem.vendortitle,
    #     vendor: pending_po.vendoritem.vendor.name,
    #     upc: pending_po.vendoritem.upc,
    #     cost: pending_po.vendoritem.cost,
    #     buyboxprice: pending_po.vendoritem.vendorasin.buyboxprice,
    #     fbafee: pending_po.vendoritem.vendorasin.fbafee,
    #     storagefee: pending_po.vendoritem.vendorasin.storagefee,
    #     variableclosingfee: pending_po.vendoritem.vendorasin.variableclosingfee,
    #     commissionpct: pending_po.vendoritem.vendorasin.commissionpct,
    #     commissiionfee: pending_po.vendoritem.vendorasin.commissiionfee,
    #     salespermonth: pending_po.vendoritem.vendorasin.salespermonth,
    #     packagequantity: pending_po.vendoritem.vendorasin.packagequantity,
    #     totaloffers: pending_po.vendoritem.vendorasin.totaloffers,
    #     fbaoffers: pending_po.vendoritem.vendorasin.fbaoffers,
    #     fbmoffers: pending_po.vendoritem.vendorasin.fbmoffers,
    #     margin: pending_po.vendoritem.margin,
    #     profit: pending_po.vendoritem.profit,
    #     packcount: pending_po.bundle_quantity,
    #     packcost: pending_po.vendoritem.packcost,
    #     vendorsku: pending_po.vendoritem.vendorsku,
    #     salesrank: pending_po.vendoritem.vendorasin.salesrank,
    #     product_groups_id: pending_po.vendoritem.vendorasin.product_groups_id,
    #     item_id: pending_po.vendoritem.id,
    #     order_quantity: pending_po.order_quantity,
    #     single: pending_po.order_quantity * pending_po.bundle_quantity,
    #     missing: pending_po.missing,
    #     order_cost: pending_po.order_cost,
    #     received_quantity:  received_quantity_pack,
    #     single_pack_received_quantity: received_quantity,
    #     prepinstruction: pending_po.vendoritem.seller_sku.prepinstruction,
    #     sellersku: pending_po.vendoritem.sellersku,
    #     fnsku: pending_po.vendoritem.seller_sku.fnsku,
    #     inbound_destination: pending_po.vendoritem.seller_sku.inbound_destination,
    #     po_name: pending_po.pending_po_index.po_name,
    #     user: pending_po.vendoritem.vendor.user.full_name,
    #     mispick_qty: pending_po.mispick_qty,
    #     damaged_qty: pending_po.damaged_qty,
    #     stage_status: stage_status,
    #     shipment_id: shipment_id,
    #     datatype: 'stage_item',

    #     large_image: pending_po.vendoritem.vendorasin.large_image,
    #     name: pending_po.vendoritem.vendorasin.name,
    #     bagger_number: pending_po.vendoritem.seller_sku.bagger_number,
    #     snl: pending_po.vendoritem.seller_sku.snl
    #     }
    # end

  def export_for_xlsx
    return if workable.vendoritem.blank? || workable.vendoritem.vendorasin.blank?

    vendoritem = workable.vendoritem
    vendorasin = workable.vendoritem.vendorasin
    pending_po_index = workable.pending_po_index
    {
      "SKU Status" => vendoritem.seller_sku.sku_status,
      "INVOICE NUMBER" => (workable.invoice_number || "N/A").to_s, "CREDIT CHARGE" => workable&.pending_po_index.credit_charge,
      "Date" => workable.created_at, "PO#" => workable.pending_po_index.po_code,
      "Vendor" => vendoritem.vendor.name, "Item ID" => workable.id,
      "Item name" => vendoritem.title, "Seller SKU" => vendoritem.seller_sku.sku,
      "ASIN" => vendoritem.vendorasin.asin, "VendorSKU" => vendoritem.vendorsku,
      "Unit Price" => workable.cost, "Bundle" => workable.bundle_quantity,
      "Total order QTY" => workable.order_quantity,
      "Total order QTY in Bundles" => workable.order_quantity_in_bundle,
      "Total On Invoice QTY" => workable.quantity_on_invoice,
      "Total On Invoice QTY in Bundles" => workable.quantity_on_invoice_in_bundle,
      "Total Units Received To Warehouse" => received_quantity_in_units.to_i,
      "Total Received Bundles To Warehouse" => received_quantity.to_i,
      "Vendor Missing Units" => workable.quantity_on_invoice.to_i - received_quantity_in_units.to_i,
      "Vendor Missing Total Price" => (workable.quantity_on_invoice.to_f - received_quantity_in_units.to_f) * workable.cost,
      "Corrective action" => workable.corrective_action,
      "Total Units shipped to amazon" => shipped_to_amazon_in_units,
      "Bundles shipped to Amazon" => in_shipment_quantity_for_recon,
      "Warehouse Missing Units" => received_quantity_in_units - shipped_to_amazon_in_units,
      "Warehouse Missing Bundle" => received_quantity.to_i - in_shipment_quantity,
      "Warehouse Mising Total Price" => (received_quantity_in_units - shipped_to_amazon_in_units) * workable.cost,
      "FBA SHIPMENT #" => inbound_shipment_item&.inbound_shipment&.shipment_id,
      "Total Units Received to Amazon" => amazon_recieved_in_units_for_recon,
      "Bundles Received to Amazon" => amazon_recieved,
      "Missing at Amazon " => shipped_to_amazon_in_units - amazon_recieved_in_units_for_recon,
      "Amazon Total Price" => (shipped_to_amazon_in_units - amazon_recieved_in_units_for_recon) * workable.cost,
      "Corrective action " => workable.amazon_corrective_actions,
      "Shipment Status " => inbound_shipment_item&.inbound_shipment&.shipment_status,
      "NOTES" => workable.notes, "Storage Units" => workable.quantity_in_storage,
      "Vendor Credit" => workable.vendor_credit,
      "Amazon Credit" => workable.reimbursed.to_f,
      "order total" => workable.order_cost,
      "invoice total" => workable.quantity_on_invoice.to_f * workable.cost,
      "received total" => received_quantity_in_units * workable.cost,
      "shipped total" => shipped_to_amazon_in_units * workable.cost,
      "amazon total" => amazon_recieved_in_units_for_recon * workable.cost,
      "Storage total" => workable.quantity_in_storage * workable.cost,
      "prep fee" => workable&.total_prep_fee_for_recon,
      "shipping fee" => workable&.total_shipping_fee_for_recon,
      "amazon fee" => workable&.total_amazon_fee_for_recon,
      "total inventory in bundle" => workable.vendoritem.seller_sku.quantity_in_inventory,
      "total inventory cost" => workable.vendoritem.seller_sku.inventory_cost,
      "total inventory with sales_price" => workable.vendoritem.seller_sku.inventory_price,
      "total sold in bundle" => sold_quantity,
      "total sold cost" => sold_quantity * ppo_bundle_quantity.to_i * workable&.cost.to_f,
      "total sales amount" => sold_quantity * workable&.vendoritem&.seller_sku&.price.to_f,
      "missing inventroy from amazon" => workable&.missing_inventory_from_amz,
      "missing inventroy from amazon with cost" => workable&.missing_inventory_from_amz_with_cost,
      "missing inventroy from amazon with sales price" => workable&.missing_inventory_from_amz_with_sales_price
    }
  end

  def purchase_order_name
    return "N/A" if workable.nil? || workable_type != 'PendingPo' || workable.pending_po_index.nil?

    workable.pending_po_index.po_name
  end

  def vendor_owner_name
    return "N/A" if vendoritem.blank? || vendoritem.vendor.blank? || vendoritem.vendor.user.blank?

    vendoritem.vendor.user.full_name
  end

  def vendor_name
    return "N/A" if vendoritem.blank? || vendoritem.vendor.blank? || vendoritem.vendor.name.blank?

    vendoritem.vendor.name
  end

  def asin
    return "N/A" if vendoritem.blank? || vendoritem.vendorasin.blank? || vendoritem.vendorasin.asin.blank?

    vendoritem.vendorasin.asin
  end

  def sellersku
    return "N/A" if vendoritem.blank?

    vendoritem.sellersku
  end

  def sku
    return "N/A" if vendoritem.blank? || vendoritem.seller_sku.blank? || vendoritem.seller_sku.sku.blank?

    vendoritem.seller_sku.sku
  end

  def title_name
    return "N/A" if vendoritem.blank? || vendoritem.vendorasin.blank? || vendoritem.vendorasin.brand.blank?

    vendoritem.vendorasin.brand.name
  end

  def sku_status
    return "N/A" if vendoritem.blank? || vendoritem.seller_sku.blank? || vendoritem.seller_sku.sku_status.blank?

    vendoritem.seller_sku.sku_status
  end

  def warehouse_address
    return "N/A" if workable.nil? || workable_type != 'PendingPo' || workable.pending_po_index.nil?

    workable.pending_po_index.warehouse_address
  end

  def invoice_number
    return "N/A" if workable.nil? || workable_type != 'PendingPo' || workable.pending_po_index.nil?

    workable.pending_po_index.invoice_number
  end

  def sku_stranded_reason
    return "N/A" if vendoritem.blank? || vendoritem.seller_sku.blank? || !(vendoritem.seller_sku.stranded)
    return "N/A" if vendoritem.seller_sku.stranded_reason.nil?

    vendoritem.seller_sku.stranded_reason
  end

  def location
    if location_item_id.present?
      location = LocationItem.find_by_id(location_item_id).location
      "#{location.pallet}-#{location.row}"
    else
      return "N/A" if workable.nil? || workable_type != 'LocationItem'

      "#{workable.location.pallet}-#{workable.location.row}"
    end
  end
end
