class PostProcessingOfWalmartFileWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :finalize_files

  def perform(file_id = nil)
    @file_upload = FileUpload.find_by(id: file_id)
    return if @file_upload.nil?
    sheet = Roo::Spreadsheet.open(@file_upload.output_file_url)&.to_a
    sheet.shift
    headers = [:upc, :item_id, :description, :brand, :offer_count, :price, :categories, :length, :width, :height, :weight, :cost ]
    items = sheet.map{|d| Hash[headers.zip(d)]}
    column = [:id, :upc, :item_id, :description, :price, :offer_count, :brand, :categories, :length, :width, :height, :weight, :cost ]
    walmart_product_records = []
    items.each do |item|
      upc = item[:upc].to_s.rjust(12, "0")
      walmart_product = WalmartProduct.find_or_create_by(upc: upc)
      walmart_product_records << {
        id: walmart_product&.id,
        upc: upc,
        item_id: item[:item_id].presence,
        description: item[:description],
        price: item[:price].presence,
        offer_count: item[:offer_count],
        brand: item[:brand],
        categories: item[:categories],
        length: item[:length].presence,
        width: item[:width].presence,
        height: item[:height].presence,
        weight: item[:weight].presence,
        cost: item[:cost].presence

      }
    end
    walmart_product_records.each_slice(500) do |walmart_product_batch|
      WalmartProduct.import(column, walmart_product_batch,
        on_duplicate_key_update: [:item_id, :price, :offer_count, :description, :brand, :categories, :length, :width, :height, :weight, :cost ])
    end
  end
end
