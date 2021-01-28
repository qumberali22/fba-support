class GenerateEntriesWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :file_uploads
  def perform(file_id)
    begin
      file_upload = FileUpload.find_by(id: file_id)
      json_content = JSON.parse open("http://" + file_upload.file_url).read

      json_content.each_slice(1000).to_a.each do |json_batch|
        entry_data = []
        entry_columns = [:file_upload_id, :id_type, :id_value, :title, :status, :service_status, :error_message, :cost, :vendor_sku, :pack_count]
        file_upload_entry_columns = [:entry_id, :file_upload_id, :cost, :vendor_sku, :pack_count]
        id_type_to_asin_mapping = get_asins_by_matching_vendorasins(json_batch)

        json_batch.each do |item|
          next if item['product_id_type'].blank? || item['product_id_value'].blank?
          current_status = item_status(item)
          asin = id_type_to_asin_mapping[item['product_id_value']]

          entry_data << {
            file_upload_id: file_upload.id,
            id_type: item['product_id_type'],
            id_value: item['product_id_value'].to_s.first(20),
            title: item['item_description'].to_s.first(200),
            status: current_status,
            service_status: service_status(current_status, asin),
            error_message: item["error_message"],
            cost: item["cost_price"] || 0,
            vendor_sku: item["sku"].to_s.first(60),
            pack_count: item["case_quantity"] || 1,
            asin: asin
          }
        end
        Entry.import(entry_columns,
                    entry_data,
                    validate: true,
                    on_duplicate_key_update: [:status, :service_status, :error_message, :cost, :vendor_sku, :pack_count])

      end
    rescue => e
      puts e.message.first(200)
      file_upload.update(status: "error", error_message: e.message.first(200))
    end
    if file_upload.entries.count == 0
      file_upload.update(status: "error", error_message: "There maybe some problem with file content, please upload the file again")
    end
  end

  def get_asins_by_matching_vendorasins(json_batch)
    id_type = json_batch[0]['product_id_type'].downcase
    id_values = json_batch.map{ |item| item["product_id_value"] }
    vendorasins = Vendorasin.where("#{id_type} IN (?)", id_values)

    vendorasins.select("#{id_type}, max(asin) as asin").
      order('id desc').
      pluck("#{id_type},asin").to_h
  end

  def service_status(current_status, asin)
    if current_status == "error"
      return 8
    elsif asin.present?
      return 1
    else
      return 0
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
