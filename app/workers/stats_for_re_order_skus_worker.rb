class StatsForReOrderSkusWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform()
    seller_skus = SellerSku.joins(:user, vendoritems: :po).where.not(users: {affiliate_manager_id: nil}).where(pos: {automatic_generated: true}).uniq
    file_path = "#{Date.today}-ReOrder-SKUs.csv"
    output_file_url = "#{Rails.root}/#{file_path}"

    CSV.open(file_path, "w") do |csv|
      csv << ["Client Name", "Client Email", "SKU", "Product Name", "ASIN", "Last Vendor", "Buy Box Profit", "Unit Sold", "In Stock Days", "Sale Velocity", "Suggested Re Order"]
      seller_skus.each do |seller_sku|
        user = seller_sku.user
        sku_data = seller_sku.as_json({days_of_sale: 30})
        reorder_quantity = seller_sku.re_order_quantity_for_po
        next if reorder_quantity < 1
        csv << [user.full_name, user.email, sku_data["sku"], sku_data["item_name"], sku_data["asin"], seller_sku.recent_vendor.try(:name), sku_data["buy_box_profit"].round(2), sku_data["sold_units"], sku_data["stock_days_remaining"], sku_data["sales_velocity_for"], reorder_quantity]
      end
    end
    UserMailer.send_reorder_stats(output_file_url).deliver_now
  end
end
