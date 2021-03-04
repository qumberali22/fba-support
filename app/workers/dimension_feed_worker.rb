class DimensionFeedWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  def perform(user_id, vendoritem_id, package_dmsn, item_dmsn)
    begin
      user = User.find(user_id)
      vendoritem = Vendoritem.find(vendoritem_id)
      package_dmsn = JSON.parse(package_dmsn)
      item_dmsn = JSON.parse(item_dmsn)
      vendorasin = vendoritem.vendorasin
      title = vendoritem.title
      seller_sku = vendoritem.seller_sku.sku
      asin = vendorasin.asin
      client = MWS.feeds(marketplace: user.mws_market_place_id,
        merchant_id: user.seller_id.to_s.upcase,
        aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
        auth_token: user.mws_access_token,
        aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY']
      )
      feed = '<?xml version="1.0" encoding="utf-8"?>
        <AmazonEnvelope
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
          xsi:noNamespaceSchemaLocation="amzn-envelope.xsd">
          <Header>
            <DocumentVersion>1.01</DocumentVersion>
            <MerchantIdentifier>'"#{user.seller_id.to_s.upcase}"'</MerchantIdentifier>
          </Header>
          <MessageType>Product</MessageType>'
      item_dimensions_xml = item_dmsn ? "
            <ItemDimensions>
              <Length unitOfMeasure='IN'>#{item_dmsn['length']}</Length>
              <Width unitOfMeasure='IN'>#{item_dmsn['width']}</Width>
              <Height unitOfMeasure='IN'>#{item_dmsn['height']}</Height>
              <Weight unitOfMeasure='LB'>#{item_dmsn['weight']}</Weight>
            </ItemDimensions>" : ""
      package_dimensions_xml = package_dmsn ? "
            <PackageDimensions>
              <Length unitOfMeasure='IN'>#{package_dmsn['length']}</Length>
              <Width unitOfMeasure='IN'>#{package_dmsn['width']}</Width>
              <Height unitOfMeasure='IN'>#{package_dmsn['height']}</Height>
              <Weight unitOfMeasure='LB'>#{package_dmsn['weight']}</Weight>
            </PackageDimensions>" : ""
      description_data = ''
      if (title || item_dimensions_xml || package_dimensions_xml)
        description_data += '<DescriptionData>'
        description_data += "<Title>#{title}</Title>" if (title)
        # description_data += "<MaxOrderQuantity>#{max_order_quantity}</MaxOrderQuantity>" if (max_order_quantity > 0)
        description_data += item_dimensions_xml if item_dimensions_xml
        description_data += package_dimensions_xml if package_dimensions_xml
        description_data += '</DescriptionData>'
      end
      feed += "
          <Message>
            <MessageID>1</MessageID>
            <OperationType>Update</OperationType>
            <Product>
              #{(seller_sku) ? "<SKU>#{seller_sku}</SKU>" : ''}"
        feed += "
              <StandardProductID>
                <Type>ASIN</Type>
                <Value>#{asin}</Value>
              </StandardProductID>
            "
      feed += description_data
      feed += "
            </Product>
          </Message>
        </AmazonEnvelope>"
      submit_result = client.submit_feed(feed, '_POST_PRODUCT_DATA_').parse
      feed_submission_id = submit_result["FeedSubmissionInfo"]["FeedSubmissionId"]
      puts feed_submission_id
      result = get_feed_submission_result(client, vendorasin, feed_submission_id, package_dmsn, item_dmsn)
    rescue Peddler::Errors::AccessDenied => error
      vendorasin.update(dm_status: "Error", dm_message: "Access to Feeds.SubmitFeed is denied.")
    rescue Exception => error
      vendorasin.update(dm_status: "Error", dm_message: error.to_s)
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
            vendorasin.update(dm_status: "Error", dm_status: "ResultMessageCode: #{result["ResultCode"]}, #{result["ResultDescription"]}")
          else
            vendorasin.update(weight: item_dmsn["weight"],
            length: item_dmsn["length"],
            width: item_dmsn["width"],
            height: item_dmsn["height"],
            packagewidth: package_dmsn["width"],
            packageheight: package_dmsn["height"],
            packagelength: package_dmsn["length"],
            packageweight: package_dmsn["weight"],
            dm_status: parsed_result["ProcessingReport"]["StatusCode"],
            dm_status: "Completed Successfully!")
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
        vendorasin.update(dm_status: "Error", dm_message: error.to_s)
      end
    end
  end
end
