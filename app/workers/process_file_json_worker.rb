class ProcessFileJsonWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical
  def perform(file_url, file_id, column, id_header, cost_header, sku_header)
    file_upload = FileUpload.find_by(id: file_id)
    Roo::Spreadsheet.open(file_url, csv_options: {encoding: Encoding::ISO_8859_1}).parse(headers: true).drop(1).each do |row|
      vendor_asin = Vendorasin.find_by("#{column}" => row[id_header])
      if row[id_header].present?
        entry = Entry.find_or_create_by(id_type: id_header.upcase, id_value: row[id_header], title: row["NAME"], vendorasin_id: vendor_asin.try(:id))
        entry.update(status: "processing") if (entry.created_at.to_date != Date.current)
        FileUploadEntry.create(entry_id: entry.id, file_upload_id: file_upload.id, cost: "#{row[cost_header]}".gsub("$", ""), vendor_sku: row[sku_header])
      end
    end
    @entries = file_upload.entries.processing
    ParseDataFromAmazonService.new(file_upload).parse_data_set
    file_upload.entries.generate_vendor_items
  end
end
