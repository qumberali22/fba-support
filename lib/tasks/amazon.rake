namespace :amazon do
  desc "TODO"
  task sync_shipments: :environment do
    shipment_ids = InboundShipment.where.not(shipment_status: "CLOSED").map(&:shipment_id)
    shipment_ids.each do |shipment_id|
      TransportContentService.new(nil, shipment_id).sync_shipment
    end
  end

  task update_old_removal_shipments: :environment do
    users = User.find(FbaRemovalShipment.pluck(:user_id).uniq)

    users.each do |user|
      @current_user = user
      @vendor_category = VendorCategory.where(name: 'Removal').first_or_create
      @vendor = @current_user.vendors.where(name: 'Removal Order').first_or_create

      init_obj('MWS::FulfillmentInventory::Client')
      puts "User ID: #{@current_user.id}"
      @current_user.fba_removal_shipments.each_with_index do |fba_removal_shipment, index|
        seller_sku = fba_removal_shipment.seller_sku
        puts "#{index}: #{seller_sku.try(:sku)}"
        generate_vendoritems(seller_sku) if seller_sku
        sleep(1)
      end
    end
  end

  desc "Update Seller sku id in order items"
  task update_order_item_ref: :environment do
    puts User.joins(:qb_subscriptions).where(mws_key_valid: true).count
    User.joins(:qb_subscriptions).where(mws_key_valid: true, mws_access_acces_key: nil).each_with_index do |user, index|
      puts "User index: #{index}"
      puts "Total Orders: #{user.mws_orders.count}"
      user.mws_orders.each_with_index do |mws_order, o_index|
        puts "Order index: #{o_index}"
        mws_order.mws_order_items.where(seller_sku_id: nil).each do |mws_order_item|
          seller_sku = user.seller_skus.find_by(sku: mws_order_item.sku)
          if seller_sku
            begin
              puts "Seller sku id: #{seller_sku.id}"
              mws_order_item.update(seller_sku_id: seller_sku.id)
            rescue Exception => e
              puts "In update order items: #{e.message}"
            end
          end
        end
      end
      user.update_columns(mws_access_acces_key: "done")
    end
  end

  def format_fields(financial_data, data_hash, prefix_name)
    return if data_hash.blank?
    financial_data[prefix_name + 'CurrencyAmount'] = data_hash['CurrencyAmount']
  end

  def init_obj(type)
    @client = Object.const_get(type).new(
      marketplace: @current_user.mws_market_place_id,
      merchant_id: @current_user.seller_id.to_s.upcase,
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'],
      auth_token: @current_user.mws_access_token,
    )
  end

  def generate_vendoritems(seller_sku)
    begin
      i_s_list = @current_user.inventory_supply_lists.find_by_seller_sku(seller_sku.sku)
      if i_s_list.present?
        create_vendoritem(i_s_list, seller_sku)
      else
        options = {}
        options[:seller_skus] = seller_sku.sku
        fulfillment_inventory_data = @client.list_inventory_supply(options).parse
        inventory_supply_list = fulfillment_inventory_data['InventorySupplyList']
        return if inventory_supply_list.blank?
        members = inventory_supply_list['member']
        members = members.is_a?(Array) ? members : [members]
        members.each do |member|
          supply_detail = member.delete("SupplyDetail")
          earliest_availability = member.delete('EarliestAvailability')
          format_fields(member, earliest_availability, 'EarliestAvailability')
          member = member.transform_keys { |key| key.to_s.underscore }
          i_s_list = @current_user.inventory_supply_lists.where(asin: member['asin'], seller_sku: seller_sku).first_or_create
          i_s_list.update(member)

          create_vendoritem(i_s_list, seller_sku)
        end
      end
    rescue Exception => e
      puts "In generate items: #{e.message}"
    end
  end

  def create_vendoritem(i_s_list, seller_sku)
    vendorasin = Vendorasin.where(asin: i_s_list.asin, marketplace_id: 'ATVPDKIKX0DER').first_or_create
    return unless vendorasin.id == seller_sku.vendorasin_id
    seller_sku.update(vendorasin_id: vendorasin.id)
    @vendor.update(vendor_category_id: @vendor_category.id)
    vendoritem = @vendor.vendoritems.where(vendorasin_id: vendorasin.id, marketplace_id: 'ATVPDKIKX0DER').first_or_create
    vendoritem.update(packcount: vendorasin.pack_count_for_vendor_item, asin: vendorasin.asin, vendortitle: vendorasin.name, seller_sku_id: seller_sku.id)
  end
end
