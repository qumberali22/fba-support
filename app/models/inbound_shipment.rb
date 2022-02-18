# == Schema Information
#
# Table name: inbound_shipments
#
#  id                                :integer          not null, primary key
#  postal_code                       :string(255)
#  name                              :string(255)
#  country_code                      :string(255)
#  state_or_province_code            :string(255)
#  address_line2                     :string(255)
#  address_line1                     :string(255)
#  city                              :string(255)
#  are_cases_required                :boolean          default(FALSE)
#  shipment_id                       :string(255)      not null
#  shipment_name                     :string(255)
#  destination_fulfillment_center_id :string(255)
#  label_prep_type                   :string(255)
#  checked_date                      :date
#  partnered_estimate                :decimal(64, 2)   default(0.0)
#  user_id                           :integer
#  created_at                        :datetime         not null
#  updated_at                        :datetime         not null
#  shipment_status                   :string(255)      default("WORKING")
#  invoice_name                      :string(255)      default("")
#  invoice_status                    :boolean          default(FALSE)
#  mix_label_charges                 :float(24)        default(0.0)
#  invoice_sent                      :boolean          default(FALSE)
#  mix_label_count                   :integer          default(0)
#  new_box_count                     :integer          default(0)
#  sold_as_set_count                 :integer          default(0)
#  ship_to_city                      :string(255)
#  ship_to_postal_code               :string(255)
#  ship_to_name                      :string(255)
#  ship_to_address1                  :string(255)
#  ship_to_address2                  :string(255)
#  ship_to_state                     :string(255)
#  attachment                        :string(255)
#  tranport_content_tmp              :text(65535)
#  sid_label_count                   :integer          default(0)
#  pending_po_index_id               :integer
#  generated_by_id                   :integer
#  shipped_at                        :datetime
#  delete_plan_by_ss                 :boolean          default(FALSE)
#  feed_message                      :text(65535)
#  feed_status                       :string(255)
#
# Indexes
#
#  index_inbound_shipments_on_shipment_id  (shipment_id) UNIQUE
#  index_inbound_shipments_on_shipped_at   (shipped_at)
#  index_inbound_shipments_on_user_id      (user_id)
#

class InboundShipment < ApplicationRecord
  serialize :tranport_content_tmp, Hash

  SHIPMENT_STATUSES = ["WORKING", "SHIPPED", "IN_TRANSIT", "DELIVERED", "CHECKED_IN", "RECEIVING", "CANCELLED", "DELETED", "CLOSED"]
  WORKING_SHIPMENT_STATUSES = ['WORKING', 'ESTIMATED', 'ESTIMATING']
  FINAL_SHIPMENT_STATUS = ["SHIPPED", "IN_TRANSIT", "DELIVERED", "CHECKED_IN", "RECEIVING", "CLOSED"]
  SYNCABLE_STATUS = ['CLOSED', 'DELETED', 'RECEIVING', 'WORKING', 'SHIPPED', 'IN_TRANSIT', 'CHECKED_IN', 'DELIVERED', 'ERROR', 'CANCELLED']

  belongs_to  :user
  belongs_to  :pending_po_index
  has_many    :inbound_shipment_items
  has_many    :outbound_shipments, through: :inbound_shipment_items
  has_many    :pending_pos, through: :inbound_shipment_items

  has_many  :transport_contents
  has_one   :ship_cus_invoice
  has_one   :shipment_invoice
  has_many  :shipment_locations
  has_many :box_items
  has_many :s_boxes
  accepts_nested_attributes_for :ship_cus_invoice
  belongs_to :generated_by, class_name: 'User'

  mount_uploader :attachment, AttachmentUploader


  # scope :search_on, -> (txt) { joins(:inbound_shipment_items).where('inbound_shipments.destination_fulfillment_center_id LIKE ? OR inbound_shipments.shipment_id LIKE ? ', "%#{txt}%", "%#{txt}%") }
  scope :search_on, -> (txt) { where('inbound_shipments.destination_fulfillment_center_id LIKE ? OR inbound_shipments.shipment_id LIKE ? ', "%#{txt}%", "%#{txt}%") }
  scope :working, ->  { where(shipment_status: WORKING_SHIPMENT_STATUSES) }
  scope :invoiced, ->  { where( invoice_status: true ) }

  after_save :set_invoice_status, on: [:update]
  after_update :update_location_item
  after_save :generate_shipment_invoice

  # def as_json(options={})
  # {
  #   id: id,
  #   shipment_id: shipment_id,
  #   destination_fulfillment_center_id: destination_fulfillment_center_id,
  #   sku_count: sku_count,
  #   ship_qty: ship_qty
  #   super.except("created_at", "updated_at").tap do |hash|
  #     hash[:user] = user
  #     hash[:warehouse_vendor] = warehouse_vendor
  #   end
  # }
  # end

  def as_json(option={})
      {
        id: id,
        name: name,
        shipment_name: shipment_name,
        user: user,
        shipment_id: shipment_id,
        destination_fulfillment_center_id: destination_fulfillment_center_id,
        are_cases_required: are_cases_required,
        sku_count: sku_count,
        ship_qty: ship_qty,
        user_name: user&.full_name,
        status: shipment_status,
        shipment_status: shipment_status,
        label_prep_type: label_prep_type,
        transport_plan: latest_transport_plan,
        transport_plan_id: latest_transport_plan&.id,
        created_at: created_at.strftime("%B %d, %Y"),
        tranport_content_tmp: tranport_content_tmp.presence || latest_transport_plan,
        postal_code: postal_code,
        country_code: country_code,
        state_or_province_code: state_or_province_code,
        address_line1: address_line1,
        address_line2: address_line2,
        city: city,
        locations: end_user(option[:current_user]).present? ? shipment_locations.where(user_id: end_user(option[:current_user]).id) : nil,
        generated_by: generated_by,
        disabled_for_user: disabled_for?(option[:current_user]),
        created_on_fba: created_on_fba,
        total_weight: total_weight,
        missing_weight_count: missing_weight_count,
        box_count: total_boxes_for_bulk_shipment(),
        remaining_qunatity_to_be_boxed: pending_po_index&.case_packed ? 0 : inbound_shipment_items.sum(&:calculate_remaining_quantity),
        feed_status: feed_status,
        feed_message: feed_message
      }
  end

  def total_boxes_for_bulk_shipment
    pending_po_index&.case_packed ? calculate_boxes() : s_boxes.count
  end

  def calculate_boxes
    total_boxes = 0
    inbound_shipment_items.each do |item|
      total_boxes += item.quantity_shipped/(item.quantity_in_case > 0 ? item.quantity_in_case : 1)
    end
    total_boxes
  end

  def total_weight
    inbound_shipment_items.sum{|inbound_shipment_item| inbound_shipment_item.quantity_shipped * inbound_shipment_item.package_weight.to_f}
  end

  def missing_weight_count
    inbound_shipment_items.select{|inbound_shipment_item| inbound_shipment_item.package_weight == nil}.count
  end

  def end_user(current_user)
    return if current_user.blank?
    case current_user.role.name
    when "Buyer", "Manager", "Warehouse"
      current_user
    when "Worker"
      current_user.warehouse_manager
    end
  end

  def set_invoice_status
    unless self.invoice_name.blank? || self.invoice_status
      self.invoice_status = true
      self.save
    end
  end
  def self.by_status keyword
    keyword.present? ? where(shipment_status: keyword) : all
  end

  def sku_count
    inbound_shipment_items.count
  end

  def ship_qty
    inbound_shipment_items.sum(:quantity_shipped)
  end

  def ship_cost
    inbound_shipment_items.sum(&:item_cost)
  end

  def copy_from_plan(plan_data)
    self.postal_code = plan_data.postal_code
    self.name = plan_data.name
    self.country_code = plan_data.country_code
    self.state_or_province_code = plan_data.state_or_province_code
    self.address_line2 = plan_data.address_line2
    self.address_line1 = plan_data.address_line1
    self.city = plan_data.city
    self.are_cases_required = plan_data.are_cases_required
    self.shipment_name = plan_data.shipment_name
    self.destination_fulfillment_center_id = plan_data.destination_fulfillment_center_id
    self.label_prep_type = plan_data.label_prep_type
    self.partnered_estimate = plan_data.partnered_estimate
    self.ship_to_city = plan_data.ship_to_city
    self.ship_to_postal_code = plan_data.ship_to_postal_code
    self.ship_to_name = plan_data.ship_to_name
    self.ship_to_address1 = plan_data.ship_to_address1
    self.ship_to_address2 = plan_data.ship_to_address2
    self.ship_to_state = plan_data.ship_to_state
    self.save
  end

  def latest_transport_plan
    transport_contents.where.not(id: nil).last
  end

  def resetable?
    transport_content = transport_contents.where.not(shipment_type: nil).try(:last)
    (transport_content.try(:shipment_type).present?) and transport_content.try(:status) != "CONFIRMED"
  end

  def total_box_count
    box_count = nil
    return box_count unless latest_transport_plan.present?
    if latest_transport_plan.small_package_and_partnered?
        box_count = latest_transport_plan.packages.count
    else
        box_count = latest_transport_plan.box_count.to_i
    end
    box_count
  end

  def total_pallete_count
    pallete_count = 0
    return pallete_count unless latest_transport_plan.present?
    pallete_count = latest_transport_plan.truck_and_partnered? ? latest_transport_plan.palletes.count : latest_transport_plan.pallete_count.to_i
    pallete_count.to_i
  end

  def pallete_charges
    total_pallete_count * 15
  end

  def pallete_label_charges
    total_pallete_count * 4 * 0.18
  end

  def box_label_charges
    total_box_count.to_i * 0.22
  end

  def mix_labels_total
    mix_label_count.to_i * 0.22
  end

  def new_box_total
    new_box_count.to_i * 2
  end

  def sold_as_set_charges
    sold_as_set_count.to_i * 0.18
  end

  def cancelled?
    shipment_status == "CANCELLED"
  end

  def generate_invoice
    invoice = ship_cus_invoice.presence || build_ship_cus_invoice
    invoice.update(invoice_name: generate_invoice_name)
  end

  def generate_invoice_name
    name = user.first_name.upcase
    "#{Date.today.strftime('%m%d%Y')}_#{name}"
  end

  def generate_shipment_invoice
    if FINAL_SHIPMENT_STATUS.include?(shipment_status) and shipment_invoice.nil? and created_on_fba
      InvoiceGenerationService.new(self).generate_shipment_invoice
    end
  end

  def created_on_fba
    inbound_shipment_items.joins(:pending_po).present? || inbound_shipment_items.joins(:outbound_shipments).present?
  end

  def update_location_item
    return if shipment_status != 'SHIPPED' || !(shipment_status_changed?)

    inbound_shipment_items.each do |inbound_shipment_item|
      pending_po = inbound_shipment_item.pending_po
      next unless pending_po
      if pending_po.location_item_id
        location_item = pending_po.location_item
        sellable_quantity = location_item.sellable_quantity
        staging_quantity = location_item.staging_quantity
        location_quantity_shipped = inbound_shipment_item.quantity_shipped.to_i > staging_quantity ? staging_quantity : inbound_shipment_item.quantity_shipped.to_i
        location_item.update(sellable_quantity: (sellable_quantity - location_quantity_shipped), staging_quantity: (staging_quantity - location_quantity_shipped) )
      else
        staging_inventory = pending_po.staging_inventory
        staging_inventory.quantity -= inbound_shipment_item.quantity_shipped
        staging_inventory.save
      end

    end
  end

  def setup_sid_label_count
    self.sid_label_count += 1
    self.save
    [-1, -1]
  end

  def generate_transport_content(by_ppo = false)
    begin
      ActiveRecord::Base.transaction do
        tranport_content_tmp[:pro_number] = dummy_pro_number if (tranport_content_tmp[:delivery_by_amazon] == false) && (tranport_content_tmp[:shipment_type] == "LTL")
        transport_content = transport_contents.create(tranport_content_tmp)
        transport_content.update!(frieght_read_date: (parse_frieght_date transport_content.frieght_read_date))
        unless by_ppo
          transport_content.box_count = shipment_label_box_count()
          transport_content.save
        end

      end
      return {status: true, message: "Transport Content and Shipemnt created successfully!"}
    rescue Exception => e
      return {status: true, message: "Shipment created successfully! but for transport content. #{e.message}"}
    end
  end

  def shipment_label_box_count
    outbound_shipments.where.not(label_index: nil).sum(:box_qty) + sid_label_count
  end

  def shipment_label_box_count_by_ppo
    pending_pos.map(&:ppo_box_qty).sum
  end

  def dummy_pro_number
    o = [(1..9), ('A'..'Z')].map(&:to_a).flatten
    (0...10).map { o[rand(o.length)] }.join
  end

  def parse_frieght_date date_str
    Date.strptime(date_str, '%m/%d/%Y') rescue nil
  end

  def disabled_for?(current_user)
    return true if generated_by.blank? || current_user.blank?

    !(generated_by_id == current_user.id || generated_by_id == current_user&.warehouse_manager&.id)
  end
end
