class DropShipService

  def fill_sqs_queue_for_given_user(user_id)
    @sqs_client = sqs_client()
    user = User.find(user_id)
    drop_ship_mappings = user.drop_ship_mappings.where(process_status: ["Done", "Error", nil])
    drop_ship_mappings = drop_ship_mappings.where.not(last_updated_at: nil).present? ? drop_ship_mappings.where.not("last_updated_at > ?", 1.hour.ago).limit(1000) : drop_ship_mappings.limit(1000)
    mapping_data = []
    not_fbm_products = []
    drop_ship_mappings.each do |drop_ship_mapping|
      if user.seller_skus.find_by(status: ["Active", "Inactive"], sku: drop_ship_mapping.amazon_identifier, fulfillment_channel: "DEFAULT")
        mapping_data << {id: drop_ship_mapping.id, site_name: drop_ship_mapping.site_name, site_identifier: drop_ship_mapping.site_identifier, amazon_identifier: drop_ship_mapping.amazon_identifier, current_price: drop_ship_mapping.current_price, current_quantity: drop_ship_mapping.current_quantity, bundle_quantity: drop_ship_mapping.bundle_quantity}
      else
        not_fbm_products << drop_ship_mapping.id
      end
    end
    DropShipMapping.where(id: mapping_data.pluck(:id)).update_all(process_status: "Added")
    DropShipMapping.where(id: not_fbm_products).update_all({process_status: "Error", error_message: "Product is not valid FBM!"})
    if mapping_data.present?
      message = {user_id: user.id, seller_id: user.seller_id, data: mapping_data}
      send_message_to_sqs(ENV["DROP_SHIP_INPUT_QUEUE"], message)
    end
  end

  def update_aws_credentials(region)
    Aws.config.update({
      region: region,
      credentials: Aws::Credentials.new(ENV['AWS_ACCESS_KEY_ID'], ENV['AWS_SECRET_ACCESS_KEY'])
      })
  end

  def sqs_client
    update_aws_credentials('us-east-2')
    Aws::SQS::Client.new(
      region: 'us-east-2',
      credentials: Aws.config[:credentials]
      )
  end

  def send_message_to_sqs(url, message = nil)
    return if message.empty?
    @sqs_client.send_message({
      queue_url: url,
      message_body: message.to_json
      })
  end

end
