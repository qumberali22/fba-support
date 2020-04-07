class SaveFulfillmentInvenotryData < BaseService
  include CommonFunctions
  def initialize(client)
    @client = client
  end

  def save_fulfillment_inventory_report_data(fulfillment_type, user_id, options = {})
    data = fetch_and_parse(fulfillment_type, options)
    @current_user = User.find(user_id)
    begin
      if fulfillment_type == 'list_inventory_supply'
        store_fulfillment_inventory(data)
      else
        raise 'Fulfilment type is invalid or not supported'
      end
      puts "Fulfillment of #{fulfillment_type} is fetched succesfully.Total records in table."
    rescue Exception => e
      error_details = [e.message, e.backtrace.join("\n")].join("\n")
      error_mail(error_details, @current_user)
      puts error_details
    end
  end

  def fetch_and_parse(fulfillment_type, options)
    retries = 0

    begin
      if fulfillment_type == 'list_inventory_supply'
        response_data = @client.list_inventory_supply(options)
        fulfillment_data = response_data.parse
      else
        return nil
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
    file_name = [options[:query_start_date_time].to_s, fulfillment_type].join('_')
    File.open(reports_path + "/#{file_name}.txt", 'w') { |file| file.write(response_data.body.to_s) }

    fulfillment_data
  end

  def store_fulfillment_inventory(fulfillment_inventory_data)
    raise "Expmty Response" if fulfillment_inventory_data.blank?
    while (fulfillment_inventory_data.present? && fulfillment_inventory_data['InventorySupplyList'].present?)
      check_next_token(fulfillment_inventory_data)
      if @next_token.present?
        save_fulfillment_inventory_data(fulfillment_inventory_data)
        fulfillment_inventory_data = @client.list_inventory_supply_by_next_token(@next_token).parse
        check_next_token(fulfillment_inventory_data)
      else
        save_fulfillment_inventory_data(fulfillment_inventory_data)
        fulfillment_inventory_data = nil
      end
    end
  end

  def save_fulfillment_inventory_data(fulfillment_inventory_data)
    inventory_supply_list = fulfillment_inventory_data['InventorySupplyList']
    return if inventory_supply_list.blank?
    members = inventory_supply_list['member']
    members = members.is_a?(Array) ? members : [members]
    members.each do |member|
      supply_detail = member.delete("SupplyDetail")
      earliest_availability = member.delete('EarliestAvailability')
      format_fields(member, earliest_availability, 'EarliestAvailability')

      member = member.transform_keys { |key| key.to_s.underscore }
      record = @current_user.inventory_supply_lists.where(asin: member.delete('asin'), seller_sku: member['seller_sku']).first_or_create
      record.update(member)
      store_supply_detail(record, supply_detail)
    end
  end

  def store_supply_detail(member, supply_detail_data)
    return if supply_detail_data.blank?
    supply_details = supply_detail_data.delete('member')
    supply_details = supply_details.is_a?(Array) ? supply_details : [supply_details]
    supply_details.each do  |supply_detail|
      latest_available_to_pick = supply_detail.delete('LatestAvailableToPick')
      earliest_available_to_pick = supply_detail.delete('EarliestAvailableToPick')
      format_fields(supply_detail, latest_available_to_pick, 'LatestAvailableToPick')
      format_fields(supply_detail, latest_available_to_pick, 'EarliestAvailableToPick')

      supply_detail = supply_detail.transform_keys { |key| key.to_s.underscore }
      supply_detail['asin'] = member.asin
      supply_detail['created_at'] = DateTime.now
      member.supply_details.create(supply_detail)
    end
  end

end
