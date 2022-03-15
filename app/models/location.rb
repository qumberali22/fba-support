# == Schema Information
#
# Table name: locations
#
#  id                      :integer          not null, primary key
#  pallet                  :string(255)
#  row                     :string(255)
#  user_id                 :integer
#  created_at              :datetime         not null
#  updated_at              :datetime         not null
#  removal_action          :boolean          default(FALSE)
#  warehouse_id            :integer
#  fba_removal_shipment_id :integer
#
# Indexes
#
#  index_locations_on_fba_removal_shipment_id  (fba_removal_shipment_id)
#  index_locations_on_user_id                  (user_id)
#

class Location < ApplicationRecord

  belongs_to :user, optional: true
  has_many :location_histories
  has_many :location_items
  has_many :storage_invoice_line_items
  has_many :storage_invoices, through: :storage_invoice_line_items
  accepts_nested_attributes_for :location_items
  before_save :set_removal_action

  def set_removal_action
    self.removal_action = false if user_id_changed?
    true
  end

  def insert_items(items, vendor_id)
    lh = location_histories.find_by(user_id: user_id, warehouse_id: warehouse_id)
    lh.update(end_time: nil) if lh.present? && location_items.without_work_order.sum(:quantity) < 1
    items.to_a.each do |item|
      item[:storeditem_id], vendorasin_id = get_storeditem_id(item, vendor_id)
      return ["Wrong identifier provided!", 422] if [item[:storeditem_id]].any?(&:blank?)
      location_item = add_location_item(item)
      # vendoritem = Vendoritem.find_by_id(item[:storeditem_id])
      # if vendoritem.seller_sku.blank?
      #   if vendoritem.vendorasin.asin.present?
          # UpdateItemByReference.perform_async(vendorasin_id, item[:storeditem_id], location_item.id, user_id)
          # location_item.update(relist_status: "Pending")
        # end
      # else
        # location_item.update(relist_status: "Completed")
      # end
    end

    ['Items Added/Updated successfully!', 200]
  end

  def add_location_item(item)
    location_item = location_items.where(user_id: user_id, warehouse_id: warehouse_id, storeditem_id: item[:storeditem_id], outbound_shipment_id: nil).first_or_create
    location_item.update(
      item_status: item[:item_status],
      sellable_quantity: location_item.sellable_quantity + item[:sellable_quantity].to_i,
      unsellable_quantity: location_item.unsellable_quantity + item[:unsellable_quantity].to_i)
    location_item
  end

  def get_storeditem_id(item, vendor_id)
    case item[:item_status]
    when 'PackCount', 'General', 'Gated'
      item[:item_ref].to_i
    when 'Excessive'
      item_by_ref(item, vendor_id)
    end
  end

  def item_by_ref(item, vendor_id)
    if item[:item_ref].length == 10
      vendorasin = Vendorasin.find_or_create_by(asin: item[:item_ref], marketplace_id: 'ATVPDKIKX0DER')
      vendoritem = Vendor.find(vendor_id).vendoritems.where(vendorasin_id: vendorasin.id, marketplace_id: 'ATVPDKIKX0DER').first_or_create
      auto_attach_sku(vendorasin, vendoritem)
      [vendoritem&.id, vendorasin&.id]
    elsif item[:item_ref].length == 12
      vendorasin = Vendorasin.where(upc: item[:item_ref]).first
      vendoritem = nil
      if vendorasin.present?
        vendoritem = Vendor.find(vendor_id).vendoritems.where(vendorasin_id: vendorasin.id, marketplace_id: 'ATVPDKIKX0DER').first_or_create
      else
        vendorasin = parse_product_data(item[:item_ref])
        vendorasin = Vendorasin.where(upc: item[:item_ref], marketplace_id: 'ATVPDKIKX0DER').first_or_create if vendorasin.blank?
        vendoritem = Vendor.find(vendor_id).vendoritems.where(vendorasin_id: vendorasin.id, marketplace_id: 'ATVPDKIKX0DER').first_or_create if vendorasin.present?
      end
      auto_attach_sku(vendorasin, vendoritem)
      [vendoritem&.id, vendorasin&.id]
    else
      [nil, nil]
    end
  end

  def auto_attach_sku(vendorasin, vendoritem)
    seller_sku = vendoritem.seller_sku
    seller_skus = vendorasin.seller_skus.where(user_id: user_id).valid
    return if seller_sku && (seller_skus.ids.include? seller_sku.id)
    vendoritem.update(seller_sku_id: seller_skus.first.id) if (seller_sku.blank?) && (seller_skus.present?)
  end

  def parse_product_data upc
    vendorasin = nil
    begin
      matching_products = user.set_client.get_matching_product_for_id(user.mws_market_place_id, 'UPC', upc).parse
      asins = [matching_products["Products"]["Product"]].flatten
      asins.each do |asin_data|
        asin = asin_data["Identifiers"]["MarketplaceASIN"]["ASIN"]
        vendorasin = Vendorasin.where(asin: asin, marketplace_id: 'ATVPDKIKX0DER').first_or_create
        vendorasin.update(upc: upc)
        break
      end
      vendorasin
    rescue Exception => e
      vendorasin
    end
  end

  def add_items(items)
    lh = location_histories.find_by(user_id: user_id)
    lh.update(end_time: nil) if lh.present? && location_items.without_work_order.sum(:quantity) < 1
    items.to_a.each do |item|
      return "Missing Parameters!" if [item["storeditem_id"]].any?(&:blank?)
      update_or_add_location(item)
    end
    'Items Added/Updated successfully!'
  end

  def update_or_add_location(item)
    location_item = location_items.where(user_id: user_id, warehouse_id: warehouse_id, storeditem_id: item["storeditem_id"], outbound_shipment_id: nil).first_or_create
    location_item.update(sellable_quantity: location_item.sellable_quantity + item["sellable_quantity"].to_i) if item["sellable_quantity"].present?
    location_item.update(unsellable_quantity: location_item.unsellable_quantity + item["unsellable_quantity"].to_i) if item["unsellable_quantity"].present?
    location_item
  end

  def add_items_by_work_order(work_order, units)
    location_item = location_items.where(user_id: user_id, warehouse_id: warehouse_id, storeditem_id: work_order.vendoritem_id, outbound_shipment_id: work_order.id).first_or_create
    location_item.update(sellable_quantity: location_item.sellable_quantity + units)
  end

  def remove_items_from_location(items)
    items.to_a.each do |item|
      return "Missing Parameters!" if item["storeditem_id"].blank?
      item = location_items.find_by(user_id: user_id, warehouse_id: warehouse_id, storeditem_id: item["storeditem_id"], outbound_shipment_id: nil)
      item.destroy if item.present?
    end
    'Item Removed from location successfully!'
  end

  def as_json(options = {})
    super.tap do |hash|
      hash["warehouse"] = User.find_by_id(warehouse_id).owner_warehouses if warehouse_id
      hash["location_items"] = location_items_record if options[:location_items_required]
    end
  end

  def location_items_record
    location_items_records = []
    location_items.each do |l_item|
      next if l_item.storeditem.nil?

      location_items_records << {
        quantity: l_item.quantity,
        sellable_quantity: l_item.sellable_quantity,
        unsellable_quantity: l_item.unsellable_quantity,
        asin: l_item&.storeditem&.vendorasin&.asin,
        sku: l_item&.storeditem&.seller_sku&.sku
      }
    end
    location_items_records
  end


  def name
    "#{pallet}#{row}"
  end

end
