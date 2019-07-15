class SaveFinancialDataService
  # include CommonFunctions

  def initialize(user)
    @client = MWS::Finances::Client.new(marketplace: user.mws_market_place_id,
      merchant_id: user.seller_id,
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: user.mws_access_token,
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'])
  end

  def save_financial_report_data(financial_type, start_time = Time.now - 10.days, end_time = Time.now - 20.minutes, options = {})
    # start_time = ("2019-05-01".to_time )
    # end_time = ("2019-05-20".to_time)

    options = {}
    options[:posted_after] = start_time
    options[:posted_before] = end_time
    @temp_time = Time.now
    # initialize_import_history(financial_type, account, options)
    data = fetch_and_parse(financial_type, options)
    begin
      case financial_type
      when 'list_financial_event_groups'
        save_financial_event_groups(data)
      when 'list_financial_events'
        @datetime = options[:posted_after].to_time.strftime("%Y-%m-%d %H:00:00")
        save_financial_events(data)
      else
        raise "#{financial_type} Financial type is invalid or not supported"
      end
      message = "Financial of #{financial_type} is fetched succesfully.Total records in table #{@total_records}."
      duration = Time.now - @temp_time
      duration = Time.at(duration).utc.strftime("%H:%M:%S")
    rescue Exception => e
      error_details = [e.message, e.backtrace.join("\n")].join("\n")
      puts error_details
    end
  end

  def fetch_and_parse(financial_type, options)
    retries = 0

    begin
      if financial_type == 'list_financial_event_groups'
        financial_event_group_started_after = options[:financial_event_group_started_after]
        response_data = @client.list_financial_event_groups(financial_event_group_started_after, options)
        financial_data = response_data.parse
      elsif financial_type == 'list_financial_events'
        options = {posted_after: options[:posted_after], posted_before: options[:posted_before]}
        response_data = @client.list_financial_events(options)
        financial_data = response_data.parse
      else
        return []
      end

    rescue Exception => e
      puts e.message
      retries += 1

      if retries <= 3
        sleep(10*retries)
        retry
      else
        error_details = [e.message, e.backtrace.join("\n")].join("\n")
        raise e
      end
    end

    reports_path = [Rails.root, '/public/reports/', DateTime.now.strftime('%Y-%m-%d').to_s].join
    unless File.directory?(reports_path)
      FileUtils.mkdir_p(reports_path)
    end
      if financial_type == 'list_financial_event_groups'
        file_name = [financial_event_group_started_after.to_s, financial_type, options[:financial_event_group_started_before].to_s].join('_')
      elsif financial_type == 'list_financial_events'
        file_name = [options[:posted_after].to_s, financial_type, options[:posted_before].to_s].join('_')
      else
        raise 'Financial type is invalid or not supported'
      end
    File.open(reports_path + "/#{file_name}.txt", 'w') { |file| file.write(response_data.body.to_s) }
    financial_data
  end

  def save_financial_event_groups(financial_data)
    while (financial_data['FinancialEventGroupList'].present? && financial_data['FinancialEventGroupList']['FinancialEventGroup'].present?)
      check_next_token(financial_data)
      if @next_token.present?
        store_financial_group(financial_data)
        financial_data = @client.list_financial_event_groups_by_next_token(@next_token).parse
        check_next_token(financial_data)
      else
        store_financial_group(financial_data)
        financial_data['FinancialEventGroupList'] = nil
      end
    end
    @total_records = FinancialEventGroup.count
  end

  def save_financial_events(financial_data)
    finances_list = []
    while (financial_data.present? && financial_data['FinancialEvents'].present?)
      check_next_token(financial_data)
      if @next_token.present?
        store_events(financial_data, finances_list)
        financial_data = @client.list_financial_events_by_next_token(@next_token).parse
        check_next_token(financial_data)
      else
        store_events(financial_data, finances_list)
        financial_data = nil
      end
    end
    finances_list.each do |f_event|
      save_financial_event(f_event)
    end
  end

  def store_events(financial_events, finances_list)
    financial_events = financial_events['FinancialEvents']
    shipment_event_list = financial_events["ShipmentEventList"]
    store_shipment_event_list(shipment_event_list, finances_list)
    refund_event_list = financial_events["RefundEventList"]
    store_refund_event_list(refund_event_list, finances_list)
    service_fee_event_list = financial_events["ServiceFeeEventList"]
    store_service_fee_event_list(service_fee_event_list, finances_list)
    adjustment_event_list = financial_events["AdjustmentEventList"]
    store_adjustment_event_list(adjustment_event_list, finances_list)
    product_ads_payment_event_list = financial_events["ProductAdsPaymentEventList"]
    store_product_ads_payment_event_list(product_ads_payment_event_list, finances_list)
    r_e_payment_event_list = financial_events["SellerReviewEnrollmentPaymentEventList"]
    store_r_e_payment_event_list(r_e_payment_event_list, finances_list)
    coupon_payment_event_list = financial_events["CouponPaymentEventList"]
    store_coupon_payment_event_list(coupon_payment_event_list, finances_list)
    financial_events.map { |key, value| @total_records = "New event list, #{key}, #{value}" if value.present?  }
  end

  def save_financial_event(financial_event)
    financial_event = financial_event.transform_keys { |key| key.to_s.underscore }
    financial_event["seller_order_id"]
    financial_event["marketplace_name"]
    seller_sku = SellerSku.find_by(sku: financial_event['seller_sku'])
    if seller_sku
      record = seller_sku.financial_events.where(posted_date: @datetime.to_time,
                                                 amount_type: financial_event["amount_type"],
                                                 amazon_order_id: financial_event['amazon_order_id'],
                                                 transaction_type: financial_event['transaction_type']).first_or_create
      record.update(financial_event.except("seller_sku"))
      puts "=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=- Here comes a hash to be saved -=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-==-=-=-=-=-"
      puts ({"posted_date" => @datetime.to_time})
      puts ({"amount_type" => financial_event["amount_type"]})
      puts ({"seller_sku" => financial_event['seller_sku']})
      puts ({"amazon_order_id" => financial_event['amazon_order_id']})
      puts ({"transaction_type" => financial_event['transaction_type']})
      puts "=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=- Here that hash is terminated -=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-==-=-=-=-=-="
    else
      puts "*********************************RECORD NOT FOUND************************************"
    end


  end

  def store_r_e_payment_event_list(r_e_payment_event_list, finances_list)
    return if r_e_payment_event_list.blank?
    r_e_payment_events = r_e_payment_event_list['SellerReviewEnrollmentPaymentEvent']
    r_e_payment_events = r_e_payment_events.is_a?(Array) ? r_e_payment_events : [r_e_payment_events]
    r_e_payment_events.each do |r_e_payment_event|
      extra_params = {transaction_type: 'SellerReviewEnrollmentPaymentEventList', quantity: r_e_payment_event['QuantityShipped'], seller_sku: r_e_payment_event['SellerSKU'], amazon_order_id: r_e_payment_event['AmazonOrderId']}
      process_r_e_payment_event(r_e_payment_event, finances_list, extra_params)

    end
  end

  def process_r_e_payment_event(r_e_payment_event, finances_list, extra_params)
    charge_component_values(r_e_payment_event, finances_list, extra_params) if r_e_payment_event['ChargeComponent'].present?
    fee_component_values(r_e_payment_event, finances_list, extra_params) if r_e_payment_event['FeeComponent'].present?
  end

  def store_product_ads_payment_event_list(product_ads_payment_event_list, finances_list)
    return if product_ads_payment_event_list.blank?
    product_ads_payment_events = product_ads_payment_event_list['ProductAdsPaymentEvent']
    product_ads_payment_events = product_ads_payment_events.is_a?(Array) ? product_ads_payment_events : [product_ads_payment_events]
    product_ads_payment_events.each do |product_ads_payment_event|
      extra_params = {transaction_type: 'ProductAdsPaymentEventList', amount_type: product_ads_payment_event['transactionType'], amount: product_ads_payment_event['transactionValue']['CurrencyAmount'], currency_code: product_ads_payment_event['transactionValue']['CurrencyCode']}

      f_e_obj = finances_list.select { |finance_list|
        finance_list[:amount_type] == extra_params[:amount_type] &&
        finance_list[:seller_sku] == extra_params[:seller_sku] &&
        finance_list[:transaction_type] == extra_params[:transaction_type] &&
        finance_list[:amazon_order_id] == extra_params[:amazon_order_id]
      }.first

      if (extra_params[:amount].to_f != 0)
        if f_e_obj.present?
          f_e_obj[:amount] = f_e_obj[:amount].to_f + extra_params[:amount].to_f
        else
          finances_list << extra_params
        end
      end
    end
  end

  def store_service_fee_event_list(service_fee_event_list, finances_list)
    return if service_fee_event_list.blank?
    service_fee_events = service_fee_event_list['ServiceFeeEvent']
    service_fee_events = service_fee_events.is_a?(Array) ? service_fee_events : [service_fee_events]
    service_fee_events.each do |service_fee_event|
      extra_params = {transaction_type: 'ServiceFeeEventList', quantity: service_fee_event['QuantityShipped'], seller_sku: service_fee_event['SellerSKU'], amazon_order_id: service_fee_event['AmazonOrderId']}
      fee_list = service_fee_event['FeeList']
      fee_component_values(fee_list, finances_list, extra_params) if fee_list.present?
    end
  end

  def store_adjustment_event_list(adjustment_event_list, finances_list)
    return if adjustment_event_list.blank?
    adjustment_events = adjustment_event_list["AdjustmentEvent"]
    adjustment_events = adjustment_events.is_a?(Array) ? adjustment_events : [adjustment_events]
    adjustment_events.each do |adjustment_event|
      adjustment_item_list = adjustment_event["AdjustmentItemList"]
      if adjustment_item_list.present?
        adjustment_items = adjustment_item_list["AdjustmentItem"]
        adjustment_items = adjustment_items.is_a?(Array) ? adjustment_items : [adjustment_items]
        adjustment_items.each do |adjustment_item|
          next if adjustment_item.blank?
          extra_params = {transaction_type: 'AdjustmentEventList', quantity: adjustment_item['Quantity'], seller_sku: adjustment_item['SellerSKU'], amazon_order_id: adjustment_item['AmazonOrderId'], amount_type: 'TotalAmount', amount: adjustment_item['TotalAmount']['CurrencyAmount'], currency_code: adjustment_item['TotalAmount']['CurrencyCode']}
          adjustment_list(finances_list, extra_params)
        end
      else
        extra_params = {transaction_type: 'AdjustmentEventList', amount_type: adjustment_event['AdjustmentType'], amount: adjustment_event['AdjustmentAmount']['CurrencyAmount'], currency_code: adjustment_event['AdjustmentAmount']['CurrencyCode']}
        adjustment_list(finances_list, extra_params)
      end
    end
  end

  def adjustment_list(finances_list, extra_params)
    f_e_obj = finances_list.select { |finance_list|
      finance_list[:amount_type] == extra_params[:amount_type] &&
      finance_list[:seller_sku] == extra_params[:seller_sku] &&
      finance_list[:transaction_type] == extra_params[:transaction_type] &&
      finance_list[:amazon_order_id] == extra_params[:amazon_order_id]
    }.first
    if (extra_params[:amount].to_f != 0)
      if f_e_obj.present?
        f_e_obj[:amount] = f_e_obj[:amount].to_f + extra_params[:amount].to_f
      else
        finances_list << extra_params
      end
    end
  end

  def store_coupon_payment_event_list(coupon_payment_event_list, finances_list)
    return if coupon_payment_event_list.blank?
    coupon_payment_events = coupon_payment_event_list["CouponPaymentEvent"]
    coupon_payment_events = coupon_payment_events.is_a?(Array) ? coupon_payment_events : [coupon_payment_events]
    coupon_payment_events.each do |coupon_payment_event|
      format_fields(coupon_payment_event, coupon_payment_event["TotalAmount"], 'TotalAmount')

      fee_component_values(coupon_payment_event, coupon_payment_event) if coupon_payment_event.present?
      charge_component_values(coupon_payment_event, coupon_payment_event) if coupon_payment_event.present?

      coupon_payment_event = coupon_payment_event.transform_keys { |key| key.to_s.underscore }
      record = CouponPaymentEventList.where(posted_date: coupon_payment_event["posted_date"], payment_event_id: coupon_payment_event["payment_event_id"]).first_or_create

      record.update(coupon_payment_event)
    end
  end

  def store_refund_event_list(refund_event_list, finances_list)
    return if refund_event_list.blank?
    refund_events = refund_event_list['ShipmentEvent']
    refund_events = refund_events.is_a?(Array) ? refund_events : [refund_events]
    refund_events.each do |refund_event|
      shipment_item_adjustment_list = refund_event["ShipmentItemAdjustmentList"]
      shipment_items = shipment_item_adjustment_list['ShipmentItem']
      shipment_items = shipment_items.is_a?(Array) ? shipment_items : [shipment_items]
      shipment_items.each do |shipment_item|
        extra_params = {transaction_type: 'RefundEventList', quantity: shipment_item['QuantityShipped'], seller_sku: shipment_item['SellerSKU'], amazon_order_id: refund_event['AmazonOrderId']}
        process_refund_shipment_item(shipment_item, finances_list, extra_params)
      end
    end
  end

  def process_refund_shipment_item(shipment_item, finances_list, extra_params)
    promotion_adjustment_list = shipment_item["PromotionAdjustmentList"]
    promotion_values(promotion_adjustment_list, finances_list, extra_params) if promotion_adjustment_list.present?

    item_fee_adjustment_list = shipment_item["ItemFeeAdjustmentList"]
    fee_component_values(item_fee_adjustment_list, finances_list, extra_params) if item_fee_adjustment_list.present?

    item_charge_adjustment_list = shipment_item["ItemChargeAdjustmentList"]
    charge_component_values(item_charge_adjustment_list, finances_list, extra_params) if item_charge_adjustment_list.present?

    item_tax_withheld_list = shipment_item["ItemTaxWithheldList"]
    item_tax_withheld_values(item_tax_withheld_list, finances_list, extra_params) if item_tax_withheld_list.present?
  end

  def store_shipment_event_list(shipment_event_list, finances_list)
    return if shipment_event_list.blank?
    shipment_events = shipment_event_list['ShipmentEvent']
    shipment_events = shipment_events.is_a?(Array) ? shipment_events : [shipment_events]
    shipment_events.each do |shipment_event|
      shipment_item_list = shipment_event["ShipmentItemList"]
      shipment_fee_list = shipment_event["ShipmentFeeList"]
      fee_component_values(shipment_event, shipment_fee_list) if shipment_fee_list.present?
      shipment_items = shipment_item_list["ShipmentItem"]
      shipment_items = shipment_items.is_a?(Array) ? shipment_items : [shipment_items]
      shipment_items.each do |shipment_item|
        extra_params = {transaction_type: 'ShipmentEventList', quantity: shipment_item['QuantityShipped'], seller_sku: shipment_item['SellerSKU'], amazon_order_id: shipment_event['AmazonOrderId']}
        process_shipment_item(shipment_item, finances_list, extra_params)
      end
    end
  end

  def process_shipment_item(shipment_item, finances_list, extra_params)
    map_charge = shipment_item["ItemChargeList"]
    map_fee = shipment_item["ItemFeeList"]
    map_promotion = shipment_item["PromotionList"]
    map_item_tax_with_held = shipment_item["ItemTaxWithheldList"]

    item_tax_withheld_values(map_item_tax_with_held, finances_list, extra_params) if map_item_tax_with_held.present?
    charge_component_values(map_charge, finances_list, extra_params) if map_charge.present?
    fee_component_values(map_fee, finances_list, extra_params) if map_fee.present?
    promotion_values(map_promotion, finances_list, extra_params) if map_promotion.present?
  end

  def charge_component_values(map_charge, finances_list, extra_params)
    charge_components = map_charge["ChargeComponent"]
    charge_components = charge_components.is_a?(Array) ? charge_components : [charge_components]
    charge_components.each do |charge_component|
      charge = {}
      charge[:amount_type] = charge_component['ChargeType']
      charge[:amount] = charge_component['ChargeAmount']["CurrencyAmount"]
      charge[:currency_code] = charge_component['ChargeAmount']["CurrencyCode"]

      f_e_obj = finances_list.select { |finance_list|
        finance_list[:amount_type] == charge[:amount_type] &&
        finance_list[:seller_sku] == extra_params[:seller_sku] &&
        finance_list[:transaction_type] == extra_params[:transaction_type] &&
        finance_list[:amazon_order_id] == extra_params[:amazon_order_id]
      }.first
      if (charge[:amount].to_f != 0)
        if f_e_obj.present?
          f_e_obj[:amount] = f_e_obj[:amount].to_f + charge[:amount].to_f
        else
          finances_list << charge.merge!(extra_params)
        end
      end
    end
  end

  def promotion_values(map_promotion, finances_list, extra_params)
    promotion_list = map_promotion["Promotion"]
    promotion_list = promotion_list.is_a?(Array) ? promotion_list : [promotion_list]
    promotion_list.each do |promotion|
      prmtn = {}
      prmtn[:amount_type] = promotion['PromotionType']
      prmtn[:amount] = promotion['PromotionAmount']["CurrencyAmount"]
      prmtn[:currency_code] = promotion['PromotionAmount']["CurrencyCode"]

      f_e_obj = finances_list.select { |finance_list|
        finance_list[:amount_type] == prmtn[:amount_type] &&
        finance_list[:seller_sku] == extra_params[:seller_sku] &&
        finance_list[:transaction_type] == extra_params[:transaction_type] &&
        finance_list[:amazon_order_id] == extra_params[:amazon_order_id]
      }.first
      if (prmtn[:amount].to_f != 0)
        if f_e_obj.present?
          f_e_obj[:amount] = f_e_obj[:amount].to_f + prmtn[:amount].to_f
        else
          finances_list << prmtn.merge!(extra_params)
        end
      end
    end
  end

 def fee_component_values(map_fee, finances_list, extra_params)
    fee_components = map_fee["FeeComponent"]
    fee_components = fee_components.is_a?(Array) ? fee_components : [fee_components]

    fee_components.each do |fee_component|
      fee = {}
      fee[:amount_type] = fee_component['FeeType']
      fee[:amount] = fee_component['FeeAmount']["CurrencyAmount"]
      fee[:currency_code] = fee_component['FeeAmount']["CurrencyCode"]

      f_e_obj = finances_list.select { |finance_list|
        finance_list[:amount_type] == fee[:amount_type] &&
        finance_list[:seller_sku] == extra_params[:seller_sku] &&
        finance_list[:transaction_type] == extra_params[:transaction_type] &&
        finance_list[:amazon_order_id] == extra_params[:amazon_order_id]
      }.first
      if (fee[:amount].to_f != 0)
        if f_e_obj.present?
          f_e_obj[:amount] = f_e_obj[:amount].to_f + fee[:amount].to_f
        else
          finances_list << fee.merge!(extra_params)
        end
      end
    end
  end

  def extract_data(financial_data)
    @next_token = financial_data['NextToken']
  end

  def item_tax_withheld_values(item_tax_withheld_list, finances_list, extra_params)
    tax_withheld_component = item_tax_withheld_list['TaxWithheldComponent']

    if tax_withheld_component.present?
      item_tax_withheld = {}
      item_tax_withheld[:amount_type] = tax_withheld_component['TaxCollectionModel']
      taxes_withheld = tax_withheld_component['TaxesWithheld']
      charge_components = taxes_withheld["ChargeComponent"]
      charge_components = charge_components.is_a?(Array) ? charge_components : [charge_components]

      charge_components.each do |charge_component|
        item_tax_withheld[:amount] = item_tax_withheld[:amount].to_f + charge_component['ChargeAmount']["CurrencyAmount"].to_f
        item_tax_withheld['currency_code'] = charge_component['ChargeAmount']["CurrencyCode"]
      end

      if (item_tax_withheld[:amount].to_f != 0)
        finances_list << item_tax_withheld.merge!(extra_params)
      end
    end
  end

  def store_financial_group(financial_data)
    financial_groups = financial_data['FinancialEventGroupList']['FinancialEventGroup']
    financial_groups = financial_groups.is_a?(Array) ? financial_groups : [financial_groups]
    financial_groups.each_with_index do |financial_group, index|
      format_financial_fields(financial_group, financial_group["OriginalTotal"], 'OriginalTotal')
      format_financial_fields(financial_group, financial_group["BeginningBalance"], 'BeginningBalance')
      format_financial_fields(financial_group, financial_group["ConvertedTotal"], 'ConvertedTotal')
      financial_group = financial_group.transform_keys { |key| key.to_s.underscore }
      record = FinancialEventGroup.where(financial_event_group_start: financial_group["financial_event_group_start"], financial_event_group_id: financial_group["financial_event_group_id"]).first_or_create!

      record.update(financial_group)
    end
  end

  def format_financial_fields(financial_group, data_hash, prefix_name)
    return if data_hash.blank?
    data_hash.each do |key, val|
      financial_group[prefix_name + '_' + key] = val
    end
  end

  def format_fields(financial_data, data_hash, prefix_name)
    return if data_hash.blank?
    financial_data[prefix_name + 'CurrencyAmount'] = data_hash['CurrencyAmount']
  end

   def format_fields_with_amount(financial_data, data_hash, prefix_name)
    return if data_hash.blank?
    financial_data[prefix_name + 'Amount'] = data_hash['CurrencyAmount']
  end

  def check_next_token(response_data)
    @next_token = response_data['NextToken']
  end

end
