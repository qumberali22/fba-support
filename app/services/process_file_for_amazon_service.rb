class ProcessFileForAmazonService

  def initialize(file)
    @file = file
  end

  def start_process
    Aws.config[:ecs] = {
      region: 'us-west-1',
      credentials: Aws::Credentials.new(
        ENV['ECS_KEY_ID'],
        ENV['ECS_ACCESS_KEY']),
      retry_limit: 0
    }

    client = Aws::ECS::Client.new
  task = {
    launch_type: "FARGATE",
    cluster: 'FbaCatalogAnalyzerCluster',
    task_definition: 'AmazonCatalogTask',
    network_configuration: {
      awsvpc_configuration: {
        subnets: ['subnet-b46bb5ef'], # required
        security_groups: ['sg-2c9e7f55'],
        assign_public_ip: 'ENABLED', # accepts ENABLED, DISABLED
        },
    },
    platform_version: '1.4.0',
    overrides: {
      container_overrides: [
        {
          name: 'AmazonCatalogContainer',
          environment: [
            { name: 'FILE_ID', value: @file.id.to_s },
            { name: 'KEY', value: @file['file_url'].split('/')[1] },
            { name: 'inbound_fee', value: @file.inbound_fee.to_s },
            { name: 'FILE_NAME', value: @file.file_name },
            { name: 'AWS_INPUT_BUCKET_NAME', value: ENV['AWS_BUCKET_FOR_CATALOG_FILE'] },
            { name: 'AWS_OUTPUT_BUCKET_NAME', value: ENV['AWS_BUCKET_FOR_CATALOG_OUTPUT_FILE'] },
            { name: 'BASE_URL', value: ENV['API_URL'] },
            {name: 'columns_not_required', value: @file.user.columns_not_required_for_amazon_file}
          ],
        }
      ]
    }
  }
    puts "------------Task Started-------------"
    resp = client.run_task(task)
    task_id = resp.tasks[0].containers[0].task_arn.match(/FbaCatalogAnalyzerCluster\/(.*)/)[1]
    @file.update(ecs_task_id: task_id)
  end
end
