class PullInboundShipmentWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical
  def perform()
    User.joins(:qb_subscriptions).where(mws_key_valid: true).find_each do |user|
      parse_user_shipments(user)
    end
  end

  def parse_user_shipments user, inbound_shipment = nil
    begin
      puts "#{user.full_name}"
      client = MWS.fulfillment_inbound_shipment(marketplace: user.mws_market_place_id,
        merchant_id: user.seller_id.to_s.upcase,
        aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
        auth_token: user.mws_access_token,
        aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'])

      start_date =  1.day.ago.iso8601
      end_date =  Time.current.iso8601

      if inbound_shipment.present? and inbound_shipment.user_id == user.id
        options = {
          shipment_id_list: [inbound_shipment.shipment_id]
        }
      else
        options = {
          shipment_status_list: InboundShipment::SYNCABLE_STATUS,
          last_updated_after: start_date,
          last_updated_before: end_date
        }
      end
      response = client.list_inbound_shipments(options).parse
      parse_shipment(response["ShipmentData"], user) unless response["ShipmentData"].nil?
      token = response["NextToken"]
      while token
        response = client.list_inbound_shipments_by_next_token(token).parse
        parse_shipment(response["ShipmentData"], user) unless response["ShipmentData"].nil?
        token = response["NextToken"]
      end
    rescue Exception => exception
      puts exception
    end
  end

  def parse_shipment(shipment_data, user)
    members = shipment_data["member"].ensure_array
    inbound_shipment_data = []
    inbound_shipment_columns = [:id, :shipment_id, :destination_fulfillment_center_id, :shipment_name, :shipment_status, :are_cases_required,
                                :label_prep_type, :city, :country_code, :postal_code, :name, :address_line1, :address_line2,
                                :state_or_province_code]
    inbound_shipment_items_data = []
    inbound_shipment_items_columns = [:id, :quantity_shipped, :quantity_received, :quantity_in_case, :seller_sku_id]
    members.each do |member|
      shipment_id = member["ShipmentId"]
      next if shipment_id.blank?

      inbound_shipment = user.inbound_shipments.find_or_create_by(shipment_id: shipment_id)
      inbound_shipment_data << {
        id: inbound_shipment.id,
        shipment_id: inbound_shipment.shipment_id,
        destination_fulfillment_center_id: member["DestinationFulfillmentCenterId"],
        shipment_name: member["ShipmentName"],
        shipment_status: member["ShipmentStatus"],
        are_cases_required: member["AreCasesRequired"].to_s == "true",
        label_prep_type: member["LabelPrepType"],
        city: member["ShipFromAddress"]["City"],
        country_code: member["ShipFromAddress"]["CountryCode"],
        postal_code: member["ShipFromAddress"]["PostalCode"],
        name: member["ShipFromAddress"]["Name"],
        address_line1: member["ShipFromAddress"]["AddressLine1"],
        address_line2: member["ShipFromAddress"]["AddressLine2"] || "",
        state_or_province_code: member["ShipFromAddress"]["StateOrProvinceCode"]
      }
      inbound_shipment_items_data << add_inbound_shipment_item(inbound_shipment, user)
    end

    inbound_shipment_data.each_slice(1000) do |inbound_shipment_batch|
      InboundShipment.import(inbound_shipment_columns, inbound_shipment_batch, on_duplicate_key_update: [:destination_fulfillment_center_id, :shipment_name, :shipment_status, :are_cases_required,
                                                                                            :label_prep_type, :city, :country_code, :postal_code, :name, :address_line1, :address_line2,
                                                                                            :state_or_province_code])
    end

    inbound_shipment_items_data.flatten.each_slice(1000) do |inbound_shipment_item_batch|
      InboundShipmentItem.import(inbound_shipment_items_columns, inbound_shipment_item_batch, on_duplicate_key_update: [:quantity_shipped, :quantity_received, :quantity_in_case, :seller_sku_id])
    end
  end

  def add_inbound_shipment_item(inbound_shipment, user)
    items_records = []
    client = MWS.fulfillment_inbound_shipment(marketplace: user.mws_market_place_id,
      merchant_id: user.seller_id.to_s.upcase,
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: user.mws_access_token,
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'])

    response = client.list_inbound_shipment_items({
      shipment_id: inbound_shipment.shipment_id
    }).parse
    items_records << add_item(response["ItemData"], inbound_shipment) unless response["ItemData"].nil?
    token = response["NextToken"]
    while token
      response = client.list_inbound_shipment_items_by_next_token(token).parse
      items_records << add_item(response["ItemData"], inbound_shipment) unless response["ItemData"].nil?
      token = response["NextToken"]
    end
    items_records.flatten
  end

  def add_item(item_data, shipment)
    members = item_data["member"].ensure_array
    inbound_shipment_items_data = []
    members.each do |member|
      shipment_id = member["ShipmentId"]
      next unless shipment_id == shipment.shipment_id

      seller_sku = SellerSku.where(sku: member["SellerSKU"], marketplace_id: 'ATVPDKIKX0DER').first_or_create
      item = shipment.inbound_shipment_items.find_or_create_by(seller_sku: member["SellerSKU"])
      inbound_shipment_items_data << {
        id: item.id,
        quantity_shipped: member["QuantityShipped"].to_i,
        quantity_received: member["QuantityReceived"].to_i,
        quantity_in_case: member["QuantityInCase"].to_i,
        seller_sku_id: seller_sku.id
      }
    end
    inbound_shipment_items_data
  end
end

