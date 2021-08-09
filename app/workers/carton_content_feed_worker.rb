class CartonContentFeedWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  def perform(shipment, case_pack)
    begin
      user = shipment.user
      client = MWS.feeds(marketplace: user.mws_market_place_id,
        merchant_id: user.seller_id.to_s.upcase,
        aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
        auth_token: user.mws_access_token,
        aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY']
      )
      feed = '<?xml version="1.0" encoding="UTF-8"?>
      <AmazonEnvelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="amzn-envelope.xsd">
        <Header>
            <DocumentVersion>1.01</DocumentVersion>
            <MerchantIdentifier>'"#{user.seller_id.to_s.upcase}"'</MerchantIdentifier>
        </Header>
        <MessageType>CartonContentsRequest</MessageType>
        <Message>
          <MessageID>1</MessageID>
          <CartonContentsRequest>
            <ShipmentId>'"#{shipment.shipment_id}"'</ShipmentId>'
      if case_pack
        total_boxes = shipment.inbound_shipment_items.map { |item| (item.quantity_shipped/(item.quantity_in_case > 0 ? item.quantity_in_case : 1)).to_i }.sum
        feed += '
            <NumCartons>'"#{total_boxes}"'</NumCartons>'
        shipment.inbound_shipment_items.each do |inbound_shipment_item|
          box_count = (inbound_shipment_item.quantity_shipped/(inbound_shipment_item.quantity_in_case > 0 ? inbound_shipment_item.quantity_in_case : 1)).to_i
          (1..box_count).each do |box_number|
            feed += '
              <Carton>
                <CartonId>'"#{box_number}"'</CartonId>'
                  feed += '
                  <Item>
                    <SKU>'"#{inbound_shipment_item.seller_sku}"'</SKU>
                    <QuantityShipped>'"#{inbound_shipment_item.quantity_shipped}"'</QuantityShipped>
                    <QuantityInCase>'"#{inbound_shipment_item.quantity_in_case}"'</QuantityInCase>
                  </Item>'
            feed += '
              </Carton>'
          end
        end
      else
        feed += '
            <NumCartons>'"#{shipment.s_boxes.count}"'</NumCartons>'
        shipment.s_boxes.each do |box|
          feed += '
            <Carton>
              <CartonId>'"#{box.id}"'</CartonId>'
            box.inbound_shipment_items.each do |item|
              feed += '
              <Item>
                <SKU>'"#{item.seller_sku}"'</SKU>
                <QuantityShipped>'"#{item.quantity_shipped}"'</QuantityShipped>
                <QuantityInCase>1</QuantityInCase>
              </Item>'
            end
          feed += '
            </Carton>'
        end
      end
      feed += '
          </CartonContentsRequest>
        </Message>
      </AmazonEnvelope>'
      response = updateshipment(shipment)
      (shipment.update(feed_status: "ERROR", feed_message: response[:message]);return) unless response[:success]
      submit_result = client.submit_feed(feed, '_POST_FBA_INBOUND_CARTON_CONTENTS_').parse
      feed_submission_id = submit_result["FeedSubmissionInfo"]["FeedSubmissionId"]
      puts feed_submission_id
      shipment.update(feed_status: "SUBMITTED", feed_message: "Feed added successfully.")
      result = get_feed_submission_result(client, shipment, feed_submission_id)
    rescue Peddler::Errors::AccessDenied => error
      shipment.update(feed_status: "ERROR", feed_message: "Access to Feeds.SubmitFeed is denied.")
    rescue Exception => error
      shipment.update(feed_status: "ERROR", feed_message: error.to_s)
    end
  end

  def get_feed_submission_result(client, shipment, feed_submission_id)
    retries = 10
    tried = 0
    loop do
      begin
        break if tried > 5
        feed_result = client.get_feed_submission_result(feed_submission_id)
        if feed_result.valid?
          parsed_result = feed_result.parse
          if parsed_result["ProcessingReport"]["Result"] && parsed_result["ProcessingReport"]["ProcessingSummary"]["MessagesWithError"] != "0"
            error_message = ""
            parsed_result["ProcessingReport"]["Result"].each do |error_object|
              error_message += error_object["ResultDescription"] + "\n"
            end
            parsed_result["ProcessingReport"]["ProcessingSummary"]
            shipment.update(feed_status: "ERROR", feed_message: error_message)
          else
            shipment.update(feed_status: "COMPLETED", feed_message: "Submitted Successfully!")
          end
          break
        end
      rescue => error
        tried += 1
        if tried < retries
          puts tried
          sleep(tried * 30)
          retry
        end
        shipment.update(feed_status: "ERROR", feed_message: error.message)
      end
    end
  end

  def updateshipment(shipment)
    adderss = {
      name: shipment.name,
      address_line1: shipment.address_line1,
      address_line2: shipment.address_line2,
      city: shipment.city,
      state_or_province_code: shipment.state_or_province_code,
      postal_code: shipment.postal_code,
      country_code: shipment.country_code
    }
    inbound_shipment_header = {
      shipment_name: shipment.shipment_name,
      ship_from_address: adderss,
      destination_fulfillment_center_id: shipment.destination_fulfillment_center_id,
      label_prep_preference: "SELLER_LABEL",
      are_cases_required: shipment.are_cases_required,
      shipment_status: "WORKING",
      intended_box_contents_source: "FEED",
    }

    user = shipment.user

    client = MWS.fulfillment_inbound_shipment(marketplace: user.mws_market_place_id,
      merchant_id: user.seller_id.to_s.upcase,
      aws_access_key_id: $mws_developer_id,
      auth_token: user.mws_access_token,
      aws_secret_access_key: $mws_developer_secret)
    begin
      if Rails.env.production?
        result = client.update_inbound_shipment(shipment.shipment_id, inbound_shipment_header, []).parse
        puts "updateshipment_result #{result}"
      end
    rescue Exception => error
      puts "updateshipment_error #{error.message}"
      puts inbound_shipment_items
      error_message = error.message
      error_message = "This ITEM cannot be shipped to this location. Please create a NEW shipment" if error_message.include?("NOT_ELIGIBLE_FC_FOR_ITEM")
      return {success: false, message: error_message}
    end
    return {success: true, message: "Shipment Status Updated Successfully!"}
  end
end
