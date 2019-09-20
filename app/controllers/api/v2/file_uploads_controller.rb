class Api::V2::FileUploadsController < ActionController::API
  before_action :set_file_and_filter_records, only: [:processing, :errored, :processed]

  def index
    file_uploads = current_user.file_uploads
    filter_records

    render json: {
      files: file_uploads.page(params[:filters_hash][:pageNumber] || 1).per(params[:filters_hash][:limit] || 10)
    }
  end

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
    render json: {
      success: true,
      message: "We have started working on the file!"
    }
  end

  def processing
    render json: {
      processing: @file_upload.entries.processing.page(params[:filters_hash][:pageNumber] || 1).per(params[:filters_hash][:limit] || 10)
    }
  end

  def errored
    render json: {
      errored: @file_upload.entries.errored.page(params[:filters_hash][:pageNumber] || 1).per(params[:filters_hash][:limit] || 10)
    }
  end

  def processed
    processed_entries_records = @file_upload.entries.processed
    id_type = processed_entries_records.first.id_type
    vendor_items = current_user.vendoritems.joins(:vendorasin).where(vendorasins: {id_type => processed_entries_records.map(&:id_value)})
    render json: {
      processed: vendor_items.page(params[:filters_hash][:pageNumber] || 1).per(params[:filters_hash][:limit] || 10)
    }
  end

  private

  def filter_records
    params[:filters_hash] = "{}" unless params[:filters_hash]
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0

    format_filters

  end

  def format_filters
    params[:filters_hash][:filters].each do |filter|
      if filter[:field] == "status" or filter[:field] == "condition"
        next unless filter[:value].present?
        filter[:value] = [filter[:value]] if !(filter[:value].kind_of?(Array))#converting single string search to array to make search uniform with IN Operator for queries
        filter[:value] = filter[:value].select{|val| val.present? }
      end
    end
  end

  def set_file_and_filter_records
    @file_upload = FileUpload.find_by(id: params[:id])
    filter_records
  end

end
