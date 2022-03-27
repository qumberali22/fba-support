class DropShipService

  def fill_sqs_queue_for_given_user(user_id)
    @sqs_client = sqs_client()
    user = User.find(user_id)
    drop_ship_mappings = user.drop_ship_mappings.where(process_status: ["Done", "Error", nil])
    drop_ship_mappings = drop_ship_mappings.where.not(last_updated_at: nil).present? ? drop_ship_mappings.where.not("last_updated_at > ?", 1.hour.ago) : drop_ship_mappings
    @mapping_data = []
    not_fbm_products = []
    drop_ship_mappings.each do |drop_ship_mapping|
      seller_sku = user.seller_skus.find_by(status: ["Active", "Inactive"], sku: drop_ship_mapping.amazon_identifier, fulfillment_channel: "DEFAULT")
      dimensions = nil
      if seller_sku
        vendorasin = seller_sku.vendorasin
        dimensions = {packagelength: vendorasin.packagelength.to_f, packageheight: vendorasin.packageheight.to_f, packagewidth: vendorasin.packagewidth.to_f, packageweight: vendorasin.packageweight.to_f} if vendorasin
        data = {id: drop_ship_mapping.id, site_name: drop_ship_mapping.site_name, site_identifier: drop_ship_mapping.site_identifier, amazon_identifier: drop_ship_mapping.amazon_identifier, current_price: drop_ship_mapping.current_price, current_quantity: drop_ship_mapping.current_quantity, bundle_quantity: drop_ship_mapping.bundle_quantity, is_walmart_plus_account: user.is_walmart_plus_account, dimensions: dimensions, is_two_step_shipping: drop_ship_mapping.is_two_step_shipping}
        add_product_data_to_output_queue(data, user)
      else
        not_fbm_products << drop_ship_mapping.id
      end
    end
    DropShipMapping.where(id: @mapping_data.pluck(:id)).update_all(process_status: "Added")
    DropShipMapping.where(id: not_fbm_products).update_all({process_status: "Error", error_message: "Product is not valid FBM!"})
    if @mapping_data.present?
      message = {user_id: user.id, seller_id: user.seller_id, data: @mapping_data}
      send_message_to_sqs(ENV["DROP_SHIP_INPUT_QUEUE"], message)
    end
  end

  def add_product_data_to_output_queue(data, user)
    if (@mapping_data + [data]).to_json.size > 240000
      DropShipMapping.where(id: @mapping_data.pluck(:id)).update_all(process_status: "Added")
      message = {user_id: user.id, seller_id: user.seller_id.to_s.upcase, data: @mapping_data}
      send_message_to_sqs(ENV["DROP_SHIP_INPUT_QUEUE"], message)
      @mapping_data = [data]
    else
      @mapping_data << data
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
