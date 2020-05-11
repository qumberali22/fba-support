class StatsForReOrderSkusWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform()
    seller_skus = User.joins(seller_skus: {vendoritems: :po}).where(pos: {automatic_generated: true}).uniq
    seller_skus.each do |sku|
    end
    file_path = "#{Date.today}-ReOrder-SKUs"
    output_file_url = "#{Rails.root}/#{file_path}"

    CSV.open(file_path, "w") do |csv|
      csv << ["Client Name", "Client Email", "SKU", "ASIN", "Unit Sold", "In Stock Days", "Sale Velocity", "Suggested Re Order"]
      seller_skus.each do |seller_sku|
        user = seller_sku.user
        csv << [user.full_name, user.email, seller_sku.sku, seller_sku.asin, 0, 0, 0, 0]
      end
    end
  end
end
