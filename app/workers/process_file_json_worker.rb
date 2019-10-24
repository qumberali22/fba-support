class ProcessFileJsonWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical
  def perform(file_id, vendor_id, user_id, retry_file = false)
    user = User.find_by(id: user_id)
    vendor = Vendor.find_by(id: vendor_id)
    file_upload = FileUpload.find_by(id: file_id)
    unless retry_file
      file_entry_data = []
      file_upload_entry_columns = [:entry_id, :file_upload_id, :cost, :vendor_sku, :item_description]
      json_content = JSON.parse open("http://" + file_upload.file_url).read
      batches_count = (json_content.count < 20) ? 1 : (json_content.count / 20)
      puts "WORKING ON FILE"
      file_upload.set_progress_according_to_step("Initiate")
      Parallel.map(json_content.each_slice(batches_count), in_threads: 20) { |list|
        list.each do |item|
          begin
            entry = Entry.find_or_create_by(id_type: item['product_id_type'],
                                            id_value: item['product_id_value'],
                                            title: item['NAME']
                                            )
            if item["isInvalid"]
              entry.update(status: "error", error_message: item["error_message"])
            else
              if !(entry.status == "error") && !(entry.updated_at.between?(DateTime.now - 24.hours, DateTime.now))
                entry.update(status: "processing")
              end
            end
            file_entry_data << {
              entry_id: entry.id, file_upload_id: file_upload.id,
              cost: item["cost_price"], vendor_sku: item["sku"], item_description: item["item_description"]
            }
          rescue => e
            next
          end
        end
      }
      FileUploadEntry.import(file_upload_entry_columns, file_entry_data)
    end
    begin
      puts "START TIME FOR SERVICES #{Time.now}"
      ParseDataFromAmazonService.new(file_upload).parse_data_set
      puts "END TIME FOR SERVICES #{Time.now}"
      file_upload.entries.generate_vendor_items(file_upload)
      file_upload.generate_csv
      file_upload.set_progress_according_to_step("SavingVendorItems")
      file_upload.update(status: "completed")
      puts "end_time #{Time.now}"
    rescue Exception => e
      error_details = [e.message, e.backtrace.join("\n")].join("\n")
      file_upload.update(status: "error", progress: 0, error_message: error_details)
      puts "-=-=-=-=-=-", e, "-=-=-=-=-=-=-"
    end
  end
end
