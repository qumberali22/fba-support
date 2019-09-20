class Api::V2::FileUploadsController < ActionController::API
  def presiged_url
    Aws.config[:s3] = {
        region: 'us-west-1',
        credentials: Aws::Credentials.new(
          ENV['AWS_ACCESS_KEY_ID'],
          ENV['AWS_SECRET_ACCESS_KEY']),
        retry_limit: 0
    }
    presigner = Aws::S3::Presigner.new(client: Aws::S3::Client.new)
    amz_params = {
      bucket: ENV["AWS_BUCKET_FOR_FILE_UPLOAD"],
      key: params[:file_name],
      content_type: 'application/json',
      acl: 'public-read',
      expires_in: 86400,
    }

    url = presigner.presigned_url(:put_object, amz_params)
    render json: {
      url: url
    }
  end

  def initiate_file_processing
    file_name = params[:file_name]
    vendor_id = params[:vendor_id]
    ProcessFileJsonWorker.perform_async(file_name, vendor_id, current_user.id)
  end

  def processing

  end

  def errored

  end

  def processed

  end

  def status

  end

  def method_name

  end
end
