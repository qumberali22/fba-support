class SaveMwsReportData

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
    csv_rows.each do |row|
      removal_shipment_detail = format_row(row)
      seller_sku = @current_user.seller_skus.where(sku: removal_shipment_detail.delete("sku")).first_or_create
      record = @current_user.fba_removal_shipments.where(tracking_number: removal_shipment_detail.delete("tracking_number"), seller_sku_id: seller_sku.id).first_or_create
      record.update(removal_shipment_detail)
    end
    @total_record = FbaRemovalShipment.count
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
end
