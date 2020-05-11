class StatsForReOrderSkusWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform()
    seller_skus = SellerSku.joins(vendoritems: :po).where(pos: {automatic_generated: true}).uniq
    file_path = "#{Date.today}-ReOrder-SKUs.csv"
    output_file_url = "#{Rails.root}/#{file_path}"

    CSV.open(file_path, "w") do |csv|
      csv << ["Client Name", "Client Email", "SKU", "ASIN", "Unit Sold", "In Stock Days", "Sale Velocity", "Suggested Re Order"]
      seller_skus.each do |seller_sku|
        user = seller_sku.user
        sku_data = seller_sku.as_json({days_of_sale: 30})
        next if sku_data["reorder_quantity"] == 0
        csv << [user.full_name, user.email, sku_data["sku"], sku_data["asin"], sku_data["sold_units"], sku_data["stock_days_remaining"], sku_data["sales_velocity_for"], sku_data["reorder_quantity"]]
      end
    end
  end
end
