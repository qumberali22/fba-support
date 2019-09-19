class Api::V2::FileUploadsController < ApplicationController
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
    file_name = params[:file_name].presence || "55256388.json"
    vendor_id = params[:vendor_id].presence || 8
    file_url = "#{ENV['AWS_BUCKET_FOR_FILE_UPLOAD']}.s3.amazonaws.com/#{file_name}"
    vendor = Vendor.find_by(id: vendor_id)
    file_upload = current_user.file_uploads.create(file_name: file_name, file_url: file_url, vendor_id: vendor.id)
    begin
      json_content = JSON.parse open("http://" + file_url).read
      json_content.each do |item|
        vendor_asin = Vendorasin.find_by("#{item['product_id_type'].downcase}" => item['product_id_value'])
        entry = Entry.find_or_create_by(id_type: item['product_id_type'], id_value: item['product_id_value'], title: item['NAME'], vendorasin_id: vendor_asin.try(:id))
        entry.update(status: "processing") if (entry.created_at.to_date != Date.current)
        FileUploadEntry.create(entry_id: entry.id, file_upload_id: file_upload.id, cost: item["costPrice"], vendor_sku: item["sku"])
      end
    rescue => e
      puts "-=-=-=-=-=-", e, "-=-=-=-=-=-=-"
    end
  end
end
