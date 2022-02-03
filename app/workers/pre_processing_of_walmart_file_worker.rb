require 'aws-sdk-ecs'
class PreProcessingOfWalmartFileWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform(file_id)
    file_upload = FileUpload.find_by(id: file_id)
    return if file_upload.nil?

    products = JSON.parse open("http://#{file_upload.file_url}").read
    processed_data = []
    products.each do |product|
      product_hash = create_hash
      upc = product["product_id_value"].rjust(12, "0")
      walmart_product = WalmartProduct.find_by(upc: upc)

      product_hash[:upc] = upc
      product_hash[:cost] = product["cost_price"]

      if walmart_product.present?
        product_hash[:item_id] = walmart_product.item_id
        product_hash[:offer_count] = walmart_product.offer_count
        product_hash[:price] = walmart_product.price
        product_hash[:currency] = walmart_product.currency
        product_hash[:brand] = walmart_product.brand
        product_hash[:categories] = walmart_product.categories
        product_hash[:length] = walmart_product.length
        product_hash[:width] = walmart_product.width
        product_hash[:height] = walmart_product.height
        product_hash[:weight] = walmart_product.weight.to_f
      end
      processed_data << product_hash
    end
    generate_file_name = "#{file_upload.file_name}-#{DateTime.now}.json"
    s3_object = Aws::S3::Resource.new.bucket(ENV["AWS_BUCKET_FOR_CATALOG_FILE_WALMART"]).put_object({ key: generate_file_name, body: processed_data.to_json, acl: 'public-read'})
    file_upload.update(processing_file_url: s3_object.public_url)
    payload = {
              'file_id': file_upload.id.to_s,
              'inbound_fee': file_upload.inbound_fee.to_s,
              'file_name': file_upload.file_name,
              'pre_processed_file_url': file_upload.processing_file_url,
              'columns_not_required': file_upload.user.columns_not_required_for_walmart_file.blank? ? [] : file_upload.user.columns_not_required_for_walmart_file.split(',')
    }
    response = HTTParty.post('http://34.217.40.224/api/catalogue_analyzer/input_file',
      body: payload.to_json,
      headers: { 'Content-Type' => 'application/json' }
    )
    if response.code == 200
      file_upload.update(progress: 5)
    else
      file_upload.update(error_message: "Couldn't start! API Response error")
    end
  end

  # def create_ecs_task(file_upload)
  #   Aws.config[:ecs] = {
  #     region: 'us-west-1',
  #     credentials: Aws::Credentials.new(
  #       ENV['ECS_KEY_ID'],
  #       ENV['ECS_ACCESS_KEY']),
  #     retry_limit: 0
  #   }

  #   client = Aws::ECS::Client.new
  #   task = {
  #     launch_type: "FARGATE",
  #     cluster: 'FbaCatalogAnalyzerCluster',
  #     task_definition: 'WalmartCatalogTask',
  #     network_configuration: {
  #       awsvpc_configuration: {
  #         subnets: ['subnet-b46bb5ef'], # required
  #         security_groups: ['sg-2c9e7f55'],
  #         assign_public_ip: 'ENABLED', # accepts ENABLED, DISABLED
  #         },
  #     },
  #     platform_version: '1.4.0',
  #     overrides: {
  #       container_overrides: [
  #         {
  #           name: 'WalmartCatalogContainer',
  #           environment: [
  #             {name: 'file_id', value: file_upload.id.to_s},
  #             {name: 'inbound_fee', value: file_upload.inbound_fee.to_s},
  #             {name: 'file_name', value: file_upload.file_name},
  #             {name: 'pre_processed_file_url', value: file_upload.processing_file_url},
  #             {name: 'columns_not_required', value: file_upload.user.columns_not_required_for_walmart_file}
  #           ],
  #         }
  #       ]
  #     }
  #   }
  #   puts "------------Task Started-------------"
  #   resp = client.run_task(task)
  #   task_id = resp.tasks[0].containers[0].task_arn.match(/FbaCatalogAnalyzerCluster\/(.*)/)[1]
  #   file_upload.update(ecs_task_id: task_id)
  # end

  def create_hash
    { upc: "",
      cost: nil,
      item_id: "",
      offer_count: 0,
      price: nil,
      currency: "",
      brand: nil,
      categories: nil,
      length: nil,
      width: nil,
      height: nil,
      weight: nil
    }
  end

end
