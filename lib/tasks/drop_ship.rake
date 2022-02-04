require 'aws-sdk'
namespace :drop_ship do
  desc "Add sqs messages in sqs queue!"
  task fill_sqs_queue: :environment do
    @sqs_client = sqs_client()
    resp = @sqs_client.get_queue_attributes({
      queue_url: ENV["DROP_SHIP_INPUT_QUEUE"],
      attribute_names: ["All"]
    })

    if resp.attributes["ApproximateNumberOfMessages"].to_i <= 10
      User.joins(:drop_ship_mappings).distinct.each do |user|
        puts "User ID: #{user.id}"
        user.validate_mws_credentials
        unless user.mws_key_valid
          user.drop_ship_mappings.update_all(process_status: "Error", error_message: "Amazon Keys not valid!")
          next
        end
        total_items = user.drop_ship_mappings.count
        stuck_items = user.drop_ship_mappings.where(process_status: "Added").where("updated_at < ?", 4.hours.ago)
        total_error_items = user.drop_ship_mappings.where(error_message: "Verify your identity").where("updated_at < ?", 4.hours.ago).count
        if stuck_items.count > 0
          # UserMailer.drop_ship_stuck_items(user, stuck_items.count).deliver_now
          stuck_items.update_all(process_status: nil)
        end
        if total_error_items > (total_items * 0.35).to_i
          # UserMailer.walmart_specific_error_notifier(user, total_error_items).deliver_now
        end
        drop_ship_mappings = user.drop_ship_mappings.where(process_status: ["Done", "Error", nil])
        next if drop_ship_mappings.count == 0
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
          message = {user_id: user.id, seller_id: user.seller_id.to_s.upcase, data: @mapping_data}
          send_message_to_sqs(ENV["DROP_SHIP_INPUT_QUEUE"], message)
        end
      end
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
