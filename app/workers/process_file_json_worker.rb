class ProcessFileJsonWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical
  def perform(file_name, vendor_id, user_id, retry_file = false)
    user = User.find_by(id: user_id)
    file_url = "#{ENV['AWS_BUCKET_FOR_FILE_UPLOAD']}.s3.amazonaws.com/#{file_name}"
    vendor = Vendor.find_by(id: vendor_id)
    if retry_file
      file_upload = FileUpload.find_by(file_name: file_name)
    else
      file_upload = user.file_uploads
                        .create(file_name: file_name,
                                file_url: file_url,
                                vendor_id: vendor.id)
      file_entry_data = []
      file_upload_entry_columns = [:entry_id, :file_upload_id, :cost, :vendor_sku]
      puts "start_time #{Time.now}"
      json_content = JSON.parse open("http://" + file_url).read
      json_content.each do |item|
        vendor_asin = Vendorasin.find_by("#{item['product_id_type'].downcase}" => item['product_id_value'])
        entry = Entry.find_or_create_by(id_type: item['product_id_type'],
                                        id_value: item['product_id_value'],
                                        title: item['NAME'],
                                        vendorasin_id: vendor_asin.try(:id))
        entry.update(status: "processing") if (entry.updated_at.to_date != Date.current)
        file_entry_data << {
          entry_id: entry.id, file_upload_id: file_upload.id,
          cost: item["costPrice"], vendor_sku: item["sku"]
        }
      end
      FileUploadEntry.import(file_upload_entry_columns, file_entry_data)
    end
    begin
      puts "START TIME FOR SERVICES #{Time.now}"
      ParseDataFromAmazonService.new(file_upload).parse_data_set
      puts "END TIME FOR SERVICES #{Time.now}"
      file_upload.set_progress_according_to_step("SavingVendorItems")
      file_upload.entries.generate_vendor_items(file_upload)

      puts "END TIME #{Time.now}"
    rescue => e
      file_upload.update(status: "error", progress: 0)
      puts "-=-=-=-=-=-", e, "-=-=-=-=-=-=-"
    end
  end
end
