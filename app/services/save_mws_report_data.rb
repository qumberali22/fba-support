class SaveMwsReportData < BaseService

  def initialize(client)
    @client = client
  end

  def save_report_data(report_type, user_id, options = {})
    data = fetch_and_parse(report_type, options)
    @current_user = User.find(user_id)
    begin
      case report_type
      when '_GET_FBA_FULFILLMENT_REMOVAL_ORDER_DETAIL_DATA_'
        fba_fulfillment_removal_order_detail(data)
      when '_GET_FBA_FULFILLMENT_REMOVAL_SHIPMENT_DETAIL_DATA_'
        fba_fulfillment_removal_shipment_detail(data)
      else
        raise "#{report_type} Report type is invalid or not supported"
      end
    rescue Exception => e
      error_details = [e.message, e.backtrace.join("\n")].join("\n")
      puts error_details
      error_mail(error_details, @current_user)
    end
  end

  def fetch_and_parse(report_type, options)
    retries = 0
    begin
      report_data = @client.get_report_request_list({ report_request_id_list: [options[:request_id]] }).parse
      @status = report_data['ReportRequestInfo']['ReportProcessingStatus']
      if @status == '_DONE_NO_DATA_'
        puts '_DONE_NO_DATA_'
        return []
      elsif @status == '_CANCELLED_'
        puts '_CANCELLED_'
        report_data = send_request(report_type)
      else
        report_data = send_request(report_type, options)
      end

      report_data = (report_data['ReportInfo'].is_a? Array) ? report_data['ReportInfo'].first : report_data['ReportInfo']
      raise "Blank Response" if report_data.blank?
      report_id = report_data['ReportId']
      report_result = @client.get_report(report_id)
      report_result.parse
    rescue Exception => e
      puts e.message
      retries += 1

      if retries <= 3
        sleep(120*retries)
        retry
      else
        error_details = [e.message, e.backtrace.join("\n")].join("\n")
        raise e
      end
    end
  end

  def send_request(report_type, options = {})
    if options.blank?
      report_data = @client.get_report_list({ report_type_list: [report_type] }).parse
    else
      report_data = @client.get_report_list({ report_request_id_list: [options[:request_id]] }).parse
    end
    report_data
  end

  def fba_fulfillment_removal_order_detail(csv_rows)
    csv_rows.each do |row|
      fr_data = format_row(row)
      record = @current_user.fba_fulfillment_removal_order_details.where(sku: fr_data.delete('sku'), order_id: fr_data.delete('order_id')).first_or_create
      record.update_columns(fr_data)
    end
  end

  def fba_fulfillment_removal_shipment_detail(csv_rows)
    set_removal_vendor
    client_fulfillment_inventory
    csv_rows.each do |row|
      removal_shipment_detail = format_row(row)
      seller_sku = @current_user.seller_skus.where(sku: removal_shipment_detail.delete("sku")).first_or_create
      record = @current_user.fba_removal_shipments.where(tracking_number: removal_shipment_detail.delete("tracking_number"), seller_sku_id: seller_sku.id).first_or_create
      record.update(removal_shipment_detail)
      generate_vendoritems(seller_sku)
    end
  end

  def generate_vendoritems(seller_sku)
    begin
      i_s_list = @current_user.inventory_supply_lists.find_by_seller_sku(seller_sku.sku)
      if i_s_list.present?
        create_vendoritem(i_s_list, seller_sku)
      else
        options = {}
        options[:seller_skus] = seller_sku.sku
        fulfillment_inventory_data = @client_fulfillment.list_inventory_supply(options).parse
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
    vendorasin = Vendorasin.where(asin: i_s_list.asin).first_or_create
    return unless vendorasin.id == seller_sku.vendorasin_id
    seller_sku.update(vendorasin_id: vendorasin.id)
    @vendor.update(vendor_category_id: @vendor_category.id)
    vendoritem = @vendor.vendoritems.where(vendorasin_id: vendorasin.id).first_or_create
    vendoritem.update(packcount: vendorasin.pack_count_for_vendor_item, asin: vendorasin.asin, vendortitle: vendorasin.name, seller_sku_id: seller_sku.id)
  end

  def format_row(row)
    row.to_h.map{ |k,v| if (k.include? 'date') && (v.present?) then v = DateTime.parse(v) end;[k.gsub('-', '_').to_s.strip, v] }.to_h
  end

  def update_order_keys(order)
    order["city"] = order.delete("ship_city")
    order["state"] = order.delete("ship_state")
    order["postal_code"] = order.delete("ship_postal_code")
    order["country"] = order.delete("ship_country")
  end

  def set_removal_vendor
    @vendor_category = VendorCategory.where(name: 'Removal').first_or_create
    @vendor = @current_user.vendors.where(name: 'Removal Order').first_or_create
  end

  def client_fulfillment_inventory
    @client_fulfillment = MWS::FulfillmentInventory::Client.new(
      marketplace: @current_user.mws_market_place_id,
      merchant_id: @current_user.seller_id,
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'],
      auth_token: @current_user.mws_access_token,
    )
  end

end
