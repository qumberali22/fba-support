# == Schema Information
#
# Table name: fba_removal_shipments
#
#  id                         :integer          not null, primary key
#  request_date               :datetime
#  order_id                   :string(120)
#  shipment_date              :datetime
#  disposition                :string(20)
#  shipped_quantity           :integer          default(0)
#  carrier                    :text(65535)
#  tracking_number            :text(65535)
#  seller_sku_id              :bigint
#  user_id                    :integer
#  created_at                 :datetime         not null
#  updated_at                 :datetime         not null
#  received_quantity          :integer
#  user_recorded_condition    :string(255)
#  fnsku                      :string(255)
#  sellable_quantity          :integer
#  unsellable_quantity        :integer
#  user_note                  :text(65535)
#  relist_status              :string(255)
#  relist_asin                :string(255)
#  relist_sku                 :string(255)
#  relist_message             :string(255)
#  fulfilled                  :boolean          default(FALSE)
#  inventory_action           :string(255)
#  inventory_action_completed :boolean          default(FALSE)
#  assign_to_same_shipments   :boolean          default(FALSE)
#  removal_order_type         :string(255)
#  marketplace_id             :string(255)
#  company_id                 :integer
#  warehouse_action           :string(255)
#
# Indexes
#
#  index_fba_removal_shipments_on_company_id     (company_id)
#  index_fba_removal_shipments_on_seller_sku_id  (seller_sku_id)
#  index_fba_removal_shipments_on_user_id        (user_id)
#

class FbaRemovalShipment < ApplicationRecord
  belongs_to :user
  belongs_to :seller_sku
  has_many :rs_images
  has_many :work_orders, as: :workable, class_name: 'OutboundShipment'
  accepts_nested_attributes_for :rs_images, allow_destroy: true
  validates :relist_asin, presence: {if: :assign_to_same_shipments, message: "Relist ASIN must be present if assigning all shipments"}
  validates :relist_sku, presence: {if: :assign_to_same_shipments, message: "Relist SKU must be present if assigning all shipments"}

  # default_scope { where(marketplace_id: "ATVPDKIKX0DER") }

  after_save :update_invoice, if: :received_quantity_changed?

  INVENTORY_ACTIONS = ['PUT_TO_STORAGE', 'DISPOSE','SHIP_BACK']

  def fba_removal_order
    FbaFulfillmentRemovalOrderDetail.find_by(order_id: order_id, sku: seller_sku.sku)
  end

  def as_json(attrs = {})
    vendor = user.vendors.where(name: 'Removal Order').first_or_create
    super.tap do |hash|
      if attrs[:include_detail] == false
        hash["rs_images"] = rs_images.as_json
      else
        hash["fba_removal_order"] = fba_removal_order.as_json(current_user: user, include_detail: false)
        hash["rs_images"] = rs_images.as_json
        hash["seller_sku"] = seller_sku_data(attrs[:not_required_for_removal_orders])
        hash["user"] = user_data(attrs[:not_required_for_removal_orders])
        hash["label_data"] = label_data(attrs[:not_required_for_removal_orders])
        if seller_sku.vendorasin_id and !(attrs[:not_required_for_removal_orders])
          hash["vendoritem"] = Vendoritem.find_by(vendorasin_id: seller_sku.vendorasin_id, vendor_id: vendor.id)
        end
      end
    end
  end

  def user_data(not_required_for_removal_orders)
    not_required_for_removal_orders ? { full_name: user.full_name } : user
  end

  def seller_sku_data(not_required_for_removal_orders)
    if not_required_for_removal_orders
      { recent_vendor: seller_sku&.recent_vendor&.name,
        fnsku: seller_sku.fnsku,
        sku: seller_sku.sku }
    else
      seller_sku.as_json
    end
  end

  def self.generate_presigned_urls(current_user, params, images_for = "fba_removal_images")
    Aws.config[:s3] = {
      region: 'us-west-1',
      credentials: Aws::Credentials.new(
        ENV['AWS_ACCESS_KEY_ID'],
        ENV['AWS_SECRET_ACCESS_KEY']),
      retry_limit: 0
    }
    presigner = Aws::S3::Presigner.new(client: Aws::S3::Client.new)
    presigned_urls = []

    file_list = params[:file_list]
    file_list.each do |file|
      key = "fba_removal_images/#{current_user.full_name.to_s.strip.gsub(' ', '_')}/#{file[:file_name]}"
      amz_params = {
        bucket: ENV["AWS_BUCKET_FOR_FILE_UPLOAD"],
        key: key,
        content_type: file[:content_type],
        acl: 'public-read',
        expires_in: 86400,
      }
      presigned_urls << {file_name: file[:file_name], url: presigner.presigned_url(:put_object, amz_params)}
    end
    presigned_urls
  end

  def label_data(not_required_for_removal_orders)
    sku = relist_asin.present? && relist_status != 'Error' ? user.seller_skus.find_by(sku: relist_sku) : seller_sku
    return {} if sku.blank?

    vendorasin = sku&.vendorasin
    hash = {
      item_name: vendorasin&.name || sku&.item_name,
      small_image: vendorasin&.small_image
    }
    unless not_required_for_removal_orders
      hash.merge!({
        fnsku: sku&.fnsku,
        item_condition: sku&.item_condition,
        packagequantity: vendorasin&.packagequantity
      })
    end
    hash
  end

  def update_invoice
    invoice = user.removal_invoices.where(status: 'Open', month: I18n.l(Time.current, format: "%B"), year: I18n.l(Time.current, format: "%Y")).first_or_create
    invoice.update(name: invoice.generate_removal_invoice_name)
    removal_box_invoice = invoice.removal_box_invoices.where(tracking_number: tracking_number).first_or_create
    fba_removal_shipments = user.fba_removal_shipments.where(tracking_number: tracking_number)
    removal_box_invoice.update(no_of_items: 1, box_amount: 1.0,
                               units_amount: (fba_removal_shipments.sum(:received_quantity) * 0.48).round(2),
                               units: fba_removal_shipments.sum(:received_quantity))
  end

  def assign_same_shipments
    return if relist_sku.blank? || relist_asin.blank?
    related_removal_shipments = FbaRemovalShipment.where(seller_sku_id: seller_sku_id, order_id: order_id, relist_sku: nil, relist_asin: nil)
    related_removal_shipments.update_all(
      relist_status: 'Completed',
      relist_message: 'Completed Successfully!',
      relist_sku: relist_sku,
      relist_asin: relist_asin,
    )
  end

  def auto_add_to_po vendor_item, update_po = true
    purchase_order = Po.find_by(vendoritem_id: vendor_item.id)
    quantity_to_be_added = sellable_quantity.to_i > 0 ? sellable_quantity : shipped_quantity
    if purchase_order and update_po
      total_quantity = (purchase_order.order_quantity || 0) + quantity_to_be_added
      purchase_order.update(order_quantity: total_quantity)
    else
      purchase_order = Po.find_or_create_by(vendoritem_id: vendor_item.id)
      purchase_order.update(order_quantity: quantity_to_be_added) if update_po
    end
    purchase_order
  end

  def vendoritem
    vendor = user.vendors.where(name: 'Removal Order').first_or_create
    Vendoritem.find_by(vendorasin_id: seller_sku.vendorasin_id, vendor_id: vendor.id)
  end

  def manage_po_for_quantity vendor, previous_sellable_quantity
    return if inventory_action != "SHIP_BACK"
    return if previous_sellable_quantity.nil? && sellable_quantity.nil?

    if relist_status != 'Error' and relist_asin.present?
      asin = Vendorasin.find_by(asin: relist_asin)
    else
      asin = Vendorasin.find_by(id: seller_sku.vendorasin.id)
    end
    vendor_item = vendor.vendoritems.where(vendorasin_id: asin.id, marketplace_id: 'ATVPDKIKX0DER').first_or_create
    vendor_item.update(packcount: asin.packagequantity, asin: asin.asin, vendortitle: asin.name)
    purchase_order = auto_add_to_po(vendor_item, false)

    if previous_sellable_quantity.present?
      quantity_to_be_deducted = previous_sellable_quantity - sellable_quantity.to_i
    else
      quantity_to_be_deducted = shipped_quantity - sellable_quantity.to_i
    end

    purchase_order.update(order_quantity: purchase_order.order_quantity - quantity_to_be_deducted)
  end

  def sync_quantity(quantity)
    if quantity > sellable_quantity.to_i
      false
    else
      update(sellable_quantity: (sellable_quantity.to_i - quantity) )
    end
  end

end

