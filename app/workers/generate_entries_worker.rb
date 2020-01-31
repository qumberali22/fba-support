class GenerateEntriesWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :file_uploads
  def perform(file_id)
    file_upload = FileUpload.find_by(id: file_id)
    json_content = JSON.parse open("http://" + file_upload.file_url).read

    json_content.each_slice(2000).to_a.each do |json_batch|
      entry_data = []
      file_entry_data = []
      entry_columns = [:id_type, :id_value, :title, :status, :service_status, :error_message]
      file_upload_entry_columns = [:entry_id, :file_upload_id, :cost, :vendor_sku, :pack_count]
      json_batch.each do |item|
        next if item['product_id_type'].blank? || item['product_id_value'].blank?
        current_status = item_status(item)
        entry_data << {
          id_type: item['product_id_type'],
          id_value: item['product_id_value'].to_s.first(20),
          title: item['item_description'].to_s.first(200),
          status: current_status,
          service_status: (current_status == "error" ? "8" : "0"),
          error_message: item["error_message"]
        }
        file_entry_data << {
          entry_id: item['product_id_value'],
          file_upload_id: file_upload.id,
          cost: item["cost_price"],
          vendor_sku: item["sku"].to_s.first(200),
          pack_count: item["case_quantity"]
        }
      end
      Entry.import(entry_columns,
                   entry_data,
                   validate: true,
                   on_duplicate_key_update: [:status, :service_status, :error_message])
      entries_hash = Entry.where(id_value: file_entry_data.map{|fed| fed[:entry_id]}).pluck(:id_value, :id).to_h
      entries_hash.each do |entry_data|
        updateable_data = file_entry_data.select{|fed| fed[:entry_id] == entry_data[0]}
        updateable_data.each do |data|
          data[:entry_id] = entry_data[1]
        end
      end
      FileUploadEntry.import(file_upload_entry_columns, file_entry_data)
    end
    if file_upload.entries.count == 0
      file_upload.update(status: "error", error_message: "There maybe some problem with file content, please upload the file again")
    end
  end

  def item_status item
    return "error" if item["isInvalid"]
    if item["product_id_type"] == "ASIN" and item['product_id_value'].length < 9
      return "error"
    elsif item["product_id_type"] == "UPC" and item['product_id_value'].length < 12
      return "error"
    else
      return "processing"
    end
  end
end
