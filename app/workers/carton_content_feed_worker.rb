class CartonContentsFeedWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  def perform(inbound_shipment, case_pack)
    begin
      user = inbound_shipment.user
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
          <ShipmentId>'"#{inbound_shipment.shipment_id}"'</ShipmentId>'
      if case_pack
        total_boxes = inbound_shipment.inbound_shipment_items.map { |item| (item.quantity_shipped/item.quantity_in_case).to_i }.sum
        feed = '
          <NumCartons>'"#{inbound_shipment.s_boxes.count}"'</NumCartons>'
        inbound_shipment.inbound_shipment_items.each do |inbound_shipment_item|
          box_count = (inbound_shipment_item.quantity_shipped/inbound_shipment_item.quantity_in_case).to_i
          (1..box_count).each do |box_number|
            feed += '
            <Carton>
              <CartonId>'"#{box}"'</CartonId>'
                feed += '
                <Item>
                  <SKU>'"#{item.seller_sku}"'</SKU>
                  <QuantityShipped>'"#{inbound_shipment_item.quantity_in_case}"'</QuantityShipped>
                </Item>'
            feed += '
            </Carton>'
          end
        end
      else
        inbound_shipment.s_boxes.each do |box|
          feed += '
          <Carton>
            <CartonId>'"#{box.id}"'</CartonId>'
            box.inbound_shipment_items.each do |item|
              feed += '
              <Item>
                <SKU>'"#{item.seller_sku}"'</SKU>
                <QuantityShipped>'"#{item.quantity_shipped}"'</QuantityShipped>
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

      submit_result = client.submit_feed(feed, '_POST_FBA_INBOUND_CARTON_CONTENTS_').parse
      feed_submission_id = submit_result["FeedSubmissionInfo"]["FeedSubmissionId"]
      puts feed_submission_id
      inbound_shipment.update(labels_status: "InProgress", labels_message: "Feed added successfully.")
    rescue Peddler::Errors::AccessDenied => error
      inbound_shipment.update(labels_status: "Error", labels_message: "Access to Feeds.SubmitFeed is denied.")
    rescue Exception => error
      inbound_shipment.update(labels_status: "Error", labels_message: error.to_s)
    end
  end

  def get_feed_submission_result(client, vendorasin, feed_submission_id, package_dmsn, item_dmsn)
    retries = 10
    tried = 0
    loop do
      begin
        break if tried > 5
        feed_result = client.get_feed_submission_result(feed_submission_id)
        if feed_result.valid?
          parsed_result = feed_result.parse
          if parsed_result["ProcessingReport"]["Result"] && parsed_result["ProcessingReport"]["Result"]["ResultCode"] == "Error"
            # Do something on error
          else
            # Do something on success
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
        # Do something on exception
      end
    end
  end
end
