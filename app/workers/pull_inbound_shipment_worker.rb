class PullInboundShipmentWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical
  def perform()
    User.where(mws_key_valid: true).find_each do |user|
      parse_user_shipments(user)
    end
  end

  def parse_user_shipments user, inbound_shipment = nil
    begin
      puts "#{user.full_name}"
      client = MWS.fulfillment_inbound_shipment(marketplace: user.mws_market_place_id,
        merchant_id: user.seller_id,
        aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
        auth_token: user.mws_access_token,
        aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'])

      start_date =  1.day.ago.iso8601
      end_date =  Time.current.iso8601
      if inbound_shipment.present? and inbound_shipment.user_id == user.id
        response = client.list_inbound_shipments({
          shipment_id_list: [inbound_shipment.shipment_id]
        }).parse
      else
        response = client.list_inbound_shipments({
          shipment_status_list: InboundShipment::SYNCABLE_STATUS,
          last_updated_after: start_date,
          last_updated_before: end_date
        }).parse
      end
      parse_shipment(response["ShipmentData"], user.id) unless response["ShipmentData"].nil?

      token = response["NextToken"]
      while token
        response = client.list_inbound_shipments_by_next_token(token).parse
        unless response["ShipmentData"].nil?
          parse_shipment(response["ShipmentData"], user.id)
        end

        token = response["NextToken"]
      end
    rescue Exception => exception
      puts exception
    end
  end

  def parse_shipment(shipment_data, user_id)
    user = User.find(user_id)
    members = shipment_data.ensure_array

    members.each do |member_hash|
      member = member_hash["member"]
      shipment_id = member["ShipmentId"]
      next if shipment_id.blank?

      inbound_shipment = user.inbound_shipments.find_or_create_by(shipment_id: shipment_id)
      inbound_shipment.update(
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
        state_or_province_code: member["ShipFromAddress"]["StateOrProvinceCode"],
      )

      if inbound_shipment.save
        puts shipment_id
        add_inbound_shipment_item(inbound_shipment, user)
      end
    end
  end

  def add_inbound_shipment_item(inbound_shipment, user)

    client = MWS.fulfillment_inbound_shipment(marketplace: user.mws_market_place_id,
      merchant_id: user.seller_id,
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: user.mws_access_token,
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'])
    start_date =  1.day.ago.iso8601
    end_date =  Time.current.iso8601

    response = client.list_inbound_shipment_items({
      shipment_id: inbound_shipment.shipment_id
    }).parse
    add_item(response["ItemData"], inbound_shipment) unless response["ItemData"].nil?
    token = response["NextToken"]
    while token
      response = client.list_inbound_shipment_items_by_next_token(token).parse
      add_item(response["ItemData"],inbound_shipment) unless response["ItemData"].nil?
      token = response["NextToken"]
    end
  end

  def add_item(item_data, shipment)
    members = item_data.ensure_array
    byebug
    members.each do |member|
      shipment_id = member["ShipmentId"]
      next unless shipment_id == shipment.shipment_id

      item = shipment.inbound_shipment_items.find_or_create_by(seller_sku: member["SellerSKU"])
      item.update(
        quantity_shipped: member["QuantityShipped"].to_i,
        quantity_received: member["QuantityReceived"].to_i,
        quantity_in_case: member["QuantityInCase"].to_i
      )
    end
  end
end
