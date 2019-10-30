class GenerateEntriesWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default
  def perform(file_id, json_batch)
    file_upload = FileUpload.find_by(id: file_id)
    file_entry_data = []
    file_upload_entry_columns = [:entry_id, :file_upload_id, :cost, :vendor_sku, :pack_count]
    json_batch.each do |item|
      begin
        entry = Entry.find_or_create_by(id_type: item['product_id_type'],
                                        id_value: item['product_id_value'],
                                        title: item['NAME'],
                                        )
        if item["isInvalid"]
          entry.update(status: "error", error_message: item["error_message"])
        else
          if !(entry.status == "error") && !(entry.updated_at.between?(DateTime.now - 24.hours, DateTime.now))
            entry.update(status: "processing", service_status: "0")
          end
        end
        file_entry_data << {
          entry_id: entry.id, file_upload_id: file_upload.id,
          cost: item["cost_price"], vendor_sku: item["sku"],
          pack_count: item["case_quantity"]
        }
      rescue => e
        next
      end
    end
    FileUploadEntry.import(file_upload_entry_columns, file_entry_data)
  end
end
