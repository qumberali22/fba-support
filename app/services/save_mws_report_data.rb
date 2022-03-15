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
      when '_GET_FLAT_FILE_ALL_ORDERS_DATA_BY_ORDER_DATE_', '_GET_FLAT_FILE_ALL_ORDERS_DATA_BY_LAST_UPDATE_'
        flat_file_all_orders_data_by_order_date(data)
      else
        raise "#{report_type} Report type is invalid or not supported"
      end
      @current_user.report_logs.create(report_type: report_type, status: @status, message: "Completed Successfully!", start_time: options[:start_date], end_time: options[:end_date], total_records: @total_count)
    rescue Exception => e
      error_details = [e.message, e.backtrace.join("\n")].join("\n")
      puts error_details
      @current_user.report_logs.create(report_type: report_type, status: @status, message: e.message[0..240], start_time: options[:start_date], end_time: options[:end_date], total_records: @total_count)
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

  def flat_file_all_orders_data_by_order_date(csv_rows)
    orders_records = []
    order_items_records = []
    order_columns = [:id, :merchant_order_id, :purchase_date, :last_updated_date, :order_status, :fulfillment_channel, :sales_channel, :order_channel, :url, :ship_service_level, :ship_city, :ship_state, :ship_postal_code, :ship_country, :reconcile_status]
    order_items_columns = [:mws_order_id, :seller_sku_id, :product_name, :sku, :asin, :item_status, :quantity, :currency, :item_price, :item_tax, :shipping_price, :shipping_tax, :gift_wrap_price, :gift_wrap_tax, :item_promotion_discount, :ship_promotion_discount, :promotion_ids]
    csv_rows.each do |row|
      order = @current_user.mws_orders.where(amazon_order_id: row['amazon-order-id'].to_s).first_or_create
      next if order.nil?
      #shipped_date = order_shipped_date(row['purchase-date'], row['amazon-order-id'].to_s)
      orders_records << {
        id: order.id,
        merchant_order_id: row['merchant-order-id'].to_s,
        purchase_date: Time.parse(row['purchase-date']),
        #shipped_date: shipped_date,
        last_updated_date: Time.parse(row['last-updated-date']),
        order_status: row['order-status'].to_s,
        fulfillment_channel: row['fulfillment-channel'].to_s,
        sales_channel: row['sales-channel'].to_s,
        order_channel: row['order-channel'].to_s,
        url: row['url'].to_s,
        ship_service_level: row['ship-service-level'].to_s,
        ship_city: row['ship-city'].to_s,
        ship_state: row['ship-state'].to_s,
        ship_postal_code: row['ship-postal-code'].to_s,
        ship_country: row['ship-country'].to_s,
        reconcile_status: 'pending'
      }

      sku = row['sku'].to_s
      seller_sku = @current_user.seller_skus.where(sku: sku).first_or_create
      # order_item = order.mws_order_items.where(seller_sku_id: seller_sku.id).first_or_create
      # next if order_item.nil?

      item_hash = csv_rows.select { |item| item['amazon-order-id'] == order.amazon_order_id && item['sku'] == sku }
      order_items_records << {
        mws_order_id: order.id,
        seller_sku_id: seller_sku.id,
        product_name: row['product-name'].to_s,
        sku: sku,
        asin: row['asin'].to_s,
        item_status: row['item-status'].to_s,
        quantity: item_hash.map { |item| item['quantity'].to_i }.sum,
        currency: row['currency'].to_s,
        item_price: item_hash.map { |item| item['item-price'].to_f }.sum,
        item_tax: row['item-tax'].to_f,
        shipping_price: row['shipping-price'].to_f,
        shipping_tax: row['shipping-tax'].to_f,
        gift_wrap_price: row['gift-wrap-price'].to_f,
        gift_wrap_tax: row['gift-wrap-tax'].to_f,
        item_promotion_discount: row['item-promotion-discount'].to_f,
        ship_promotion_discount: row['ship-promotion-discount'].to_f,
        promotion_ids: row[30].to_s
      }
    end
    orders_records.each_slice(300) do |order_batch|
      MwsOrder.import(order_columns, order_batch, on_duplicate_key_update: [:merchant_order_id, :purchase_date, :last_updated_date, :order_status, :fulfillment_channel, :sales_channel, :order_channel, :url, :ship_service_level, :ship_city, :ship_state, :ship_postal_code, :ship_country, :reconcile_status])
    end

    order_items_records.each_slice(100) do |order_items_batch|
      MwsOrderItem.import(order_items_columns, order_items_batch, on_duplicate_key_update: [:product_name, :sku, :asin, :item_status, :quantity, :currency, :item_price, :item_tax, :shipping_price, :shipping_tax, :gift_wrap_price, :gift_wrap_tax, :item_promotion_discount, :ship_promotion_discount, :promotion_ids])
    end
    @total_count = csv_rows.count
  end

  def order_shipped_date(purchase_date, amazon_order_id)
    created_after = (purchase_date.to_time - 1.minute).to_time.iso8601
    created_before = (purchase_date.to_time + 1.minute).to_time.iso8601
    retries = 0
    begin
      client = MWS.orders(
        merchant_id: @current_user.seller_id,
        aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'],
        marketplace: ENV['MARKETPLACE_ID'],
        aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
        auth_token: @current_user.mws_access_token)

      response = client.list_orders(client.marketplace.id, created_after: created_after, created_before: created_before).parse
      orders = response["Orders"]["Order"].is_a?(Array) ? response["Orders"]["Order"] : [response["Orders"]["Order"]]
      shipped_date = orders.find{|order| order["AmazonOrderId"] == amazon_order_id}["LatestShipDate"].to_datetime
      sleep(3)
    rescue Exception => e
      puts e.message
      retries += 1
      retry if retries <= 1
      shipped_date = nil
    end
    shipped_date
  end

  def fba_fulfillment_removal_order_detail(csv_rows)
    fba_fulfillment_removal_order_detail_recrods = []
    columns = [:id, :request_date, :order_id, :order_type, :order_status, :last_updated_date,
               :sku, :fnsku, :disposition, :requested_quantity, :cancelled_quantity,
               :disposed_quantity, :shipped_quantity, :in_process_quantity, :removal_fee, :currency]
    csv_rows.each do |row|
      record = @current_user.fba_fulfillment_removal_order_details.where(sku: row['sku'], order_id: row['order-id']).first_or_create
      next if record.blank?

      fba_fulfillment_removal_order_detail_recrods << {
        id: record.id,
        request_date: row["request-date"].to_datetime,
        order_id: row["order-id"],
        order_type: row["order-type"],
        order_status: row["order-status"],
        last_updated_date: row["last-updated-date"].to_datetime,
        sku:  row["sku"],
        fnsku: row["fnsku"],
        disposition: row["disposition"],
        requested_quantity: row["requested-quantity"],
        cancelled_quantity: row["cancelled-quantity"],
        disposed_quantity: row["disposed-quantity"],
        shipped_quantity: row["shipped-quantity"],
        in_process_quantity: row["in-process-quantity"],
        removal_fee: row["removal-fee"],
        currency: row["currency"]
      }
    end
    fba_fulfillment_removal_order_detail_recrods.each_slice(300) do |removal_orders_batch|
      FbaFulfillmentRemovalOrderDetail.import(columns, removal_orders_batch, on_duplicate_key_update: [:request_date, :order_id, :order_type, :order_status, :last_updated_date,
                                                                                   :sku, :fnsku, :disposition, :requested_quantity, :cancelled_quantity,
                                                                                   :disposed_quantity, :shipped_quantity, :in_process_quantity, :removal_fee, :currency])
    end
    @total_count = csv_rows.count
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
    @total_count = csv_rows.count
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
    vendorasin = Vendorasin.where(asin: i_s_list.asin, marketplace_id: 'ATVPDKIKX0DER').first_or_create
    return unless vendorasin.id == seller_sku.vendorasin_id
    seller_sku.update(vendorasin_id: vendorasin.id)
    @vendor.update(vendor_category_id: @vendor_category.id)
    vendoritem = @vendor.vendoritems.where(vendorasin_id: vendorasin.id, marketplace_id: 'ATVPDKIKX0DER').first_or_create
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
      merchant_id: @current_user.seller_id.to_s.upcase,
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'],
      auth_token: @current_user.mws_access_token,
    )
  end

end
