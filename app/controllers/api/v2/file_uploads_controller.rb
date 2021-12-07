class Api::V2::FileUploadsController < ActionController::API
  include ::FileUploadsHelper
  before_action :set_file_and_filter_records, only: [:processing, :errored, :processed]
  before_action :authenticate_user!
  impersonates :user

  def index
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    @file_uploads = user.file_uploads.order(created_at: :desc)
    filter_records
    sort_records

    render json: {
      total_records: @file_uploads.count,
      files: paginate_records(@file_uploads)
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
    url_amazon, url_walmart = [nil, nil]

    if params[:is_walmart_processing_required] == 'true'
      amz_params = aws_params(ENV["AWS_BUCKET_FOR_CATALOG_FILE_WALMART"], params[:file_name])
      url_walmart = presigner.presigned_url(:put_object, amz_params)
    end

    if params[:is_amazon_processing_required] == 'true'
      amz_params = aws_params(ENV["AWS_BUCKET_FOR_CATALOG_FILE"], params[:file_name])
      url_amazon = presigner.presigned_url(:put_object, amz_params)
    end
    render json: {
      url_amazon: url_amazon,
      url_walmart: url_walmart
    }
  end

  def presigned_url_for_lister
    Aws.config[:s3] = {
      region: 'us-east-2',
      credentials: Aws::Credentials.new(
        ENV['AWS_ACCESS_KEY_ID'],
        ENV['AWS_SECRET_ACCESS_KEY']),
      retry_limit: 0
    }
    presigner = Aws::S3::Presigner.new(client: Aws::S3::Client.new)
    amz_params = {
      bucket: ENV["AWS_BUCKET_FOR_LISTER_FILE"],
      key: params[:file_name],
      content_type: 'application/json',
      acl: 'public-read',
      expires_in: 86400,
    }

    url = presigner.presigned_url(:put_object, amz_params)
    render json: {
      url: url,
    }
  end

  def initiate_file_processing
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    vendor = Vendor.find_by(id: params[:vendor_id])
    if params[:is_amazon_processing_required] == 'true'
      file_upload = user.file_uploads.create(
        file_name: params[:original_file_name],
        file_url: "#{ENV['AWS_BUCKET_FOR_CATALOG_FILE']}.s3.amazonaws.com/#{params[:uniqueId]}",
        vendor_id: vendor.id,
        inbound_fee: params[:inbound_fee],
        real_prep_fee: params[:real_prep_fee],
        file_type: "Amazon"
      )
      ProcessFileForAmazonService.new(file_upload).start_process
    end

    if params[:is_walmart_processing_required] == 'true'
      file_upload = user.file_uploads.create(
        file_name: params[:original_file_name],
        file_url: "#{ENV['AWS_BUCKET_FOR_CATALOG_FILE_WALMART']}.s3.amazonaws.com/#{params[:uniqueId]}",
        vendor_id: vendor.id,
        inbound_fee: params[:inbound_fee],
        real_prep_fee: params[:real_prep_fee],
        file_type: "Walmart"
      )
    ProcessFileForWalmartService.new(file_upload).start_process
    end

    render json: {
      success: true,
      message: "We have started working on the file!"
    }
  end

  def retry_file_processing
    @file_upload = FileUpload.find_by(id: params[:id])
    ProcessFileJsonWorker.new.perform(@file_upload.id, true)
    render json: {
      success: true,
    }
  end

  def update_output_file_columns_in_user
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    user.update(user_params)
    render json: { success: true, message: "Update Successfully!" }
  end

  def get_user
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    render json: {success: true, user: user}
  end

  def processing
    @entries =  @file_upload.entries.processing
    sort_entries

    render json: {
      total_records: @entries.try(:count),
      processing: paginate_records(@entries),
      file_upload: @file_upload
    }
  end

  def errored
    @entries = @file_upload.entries.errored
    sort_entries

    render json: {
      total_records: @entries.count,
      errored: paginate_records(@entries),
      file_upload: @file_upload
    }
  end

  def processed
    processed_entries_records = @file_upload.entries.processed
    if processed_entries_records.count == 0
      render json: {
        processed: [],
        file_upload: @file_upload
      }
      return
    end
    id_type = processed_entries_records.first.id_type
    @vendor_items = current_user.vendoritems.joins(:vendorasin).where(vendor_id: @file_upload.vendor_id).where(vendorasins: {id_type => processed_entries_records.map(&:id_value)})
    sort_vendor_items

    render json: {
      total_records: @vendor_items.count,
      processed: paginate_records(@vendor_items),
      file_upload: @file_upload
    }
  end

  def download_csv
    @file_upload = FileUpload.find_by(id: params[:id])
    if @file_upload.output_file_name.nil?
      response = {
        code: 404,
        message: "File is being generated, please wait"
      }
    render json: response
    else
      redirect_to @file_upload.output_file_url
    end
  end

  def submit_walmart_file

    payload = {
      client_id: current_user.walmart_consumer_key,
      file_url: params[:url],
      is_listing: params[:is_listing]
    }
    response = HTTParty.post(ENV["LISTER_APP_URL"] + "/api/start_listing", body: payload.to_json, headers: { 'Content-Type' => 'application/json', })
    if response.parsed_response["success"]
      render json: {
        success: true,
        message: "File processing started!"
      }, code: 200
    else
      puts response.parsed_response
      render json: {
        success: false,
        message: "There was some problem uploading data! Please try again later"
      }, code: 422
    end
  end

  def potential_matches
    payload = {
      account_title: current_user.account_title_for_lister,
      walmart_public_key: current_user.walmart_consumer_key,
      walmart_secret_key: current_user.walmart_secret_key,
      user_id: current_user.id,
      email: current_user.email,
      file_path: params[:url],
      source_type: params[:source_type] || "Walmart",
      destination_type: params[:destination_type] || "Amazon"
    }
    response = HTTParty.post(ENV["LISTER_APP_URL"] + "/api/potential_matches/identify_profitable_products", body: payload.to_json, headers: { 'Content-Type' => 'application/json', })
    puts response.parsed_response
    if response.parsed_response["success"]
      render json: {
        success: true,
        message: "File processing started!"
      }, code: 200
    else
      message = response.parsed_response["message"]
      render json: {
        success: false,
        message: message || "There was some problem uploading data! Please try again later"
      }, code: 422
    end
  end

  private

  def set_file_and_filter_records
    @file_upload = FileUpload.find_by(id: params[:id])
    filter_records
  end

  def paginate_records collection
    collection.page(params[:filters_hash][:pageNumber] || 1).per(params[:filters_hash][:limit] || 10)
  end

  def filter_records
    params[:filters_hash] = "{}" unless params[:filters_hash]
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0

    format_filters

    filters.each do |filter|
      @file_uploads = @file_uploads.where(vendor_id: filter[:value]) if filter[:field] == "vendor_id" and filter[:value].present?
      @file_uploads = @file_uploads.where('lower(file_name) LIKE ?', "%#{filter[:value]}%") if filter[:field] == "search_term" and filter[:value].present?
    end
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

  def sort_records
    sortOptions = params[:filters_hash][:sortOptions] || {};
    return if sortOptions.length <= 0

    order_string = FiltersService.get_order_string_for_files sortOptions

    if order_string != ''
      @file_uploads = @file_uploads.order(order_string)
    end
  end

  def sort_entries
    sortOptions = params[:filters_hash][:sortOptions] || {};
    return if sortOptions.length <= 0

    order_string = FiltersService.get_order_string_for_entries sortOptions

    if order_string != ''
      @entries = @entries.order(order_string)
    end
  end

  def user_params
    params[:user] = JSON.parse(params[:user]);
    params.require(:user).permit(
      :columns_not_required_for_amazon_file,
      :columns_not_required_for_walmart_file
    )
  end

  def sort_vendor_items
    sortOptions = params[:filters_hash][:sortOptions] || {};
    return if sortOptions.length <= 0

    order_string = FiltersService.get_order_string_for_vendor_items sortOptions

    if order_string != ''
      @vendor_items = @vendor_items.order(order_string)
    end
  end

end
