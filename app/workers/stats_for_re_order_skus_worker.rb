class StatsForReOrderSkusWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform()
    seller_skus = SellerSku.where(restock_status: true).joins(:user, vendoritems: :po).where.not(users: {affiliate_manager_id: nil}).where(pos: {automatic_generated: true}).uniq
    file_path = "#{Date.today}-ReOrder-SKUs.csv"
    output_file_url = "#{Rails.root}/#{file_path}"

    CSV.open(file_path, "w") do |csv|
      csv << ["Client Name", "Client Email", "SKU", "Product Name", "ASIN", "Last Vendor", "Buy Box Profit", "Unit Sold", "Saturation", "In Stock Days", "Sale Velocity", "Suggested Re Order", "Already Ordered Quantity", "Fulfillable Quantity" ,"Bundle Quantity", "Bundle Cost", "Cost", "Buybox Price", "Sale Price", "Vendor SKU", "Margin"]
      seller_skus.each do |seller_sku|
        user = seller_sku.user
        affiliates = user.affiliate_manager.affiliates
        saturation, saturation_beta = seller_sku.vendorasin.saturation(affiliates.ids)
        sku_data = seller_sku.as_json({days_of_sale: 30})
        reorder_quantity = seller_sku.re_order_quantity_for_po
        margin = sku_data["margin"].infinite? ? 0 : sku_data["margin"]
        vendor_sku = seller_sku.vendoritems.find_by(vendor_id: seller_sku&.recent_vendor&.id, vendorasin_id: seller_sku.vendorasin.id)&.vendorsku
        next if reorder_quantity < 1
        csv << [user.full_name, user.email, sku_data["sku"], sku_data["item_name"], sku_data["asin"], seller_sku.recent_vendor.try(:name), sku_data["buy_box_profit"].round(2), sku_data["sold_units"], saturation_beta.round(2), sku_data["days_of_sale"], sku_data["sales_velocity_for"], reorder_quantity, sku_data['already_ordered_amount'], sku_data['fulfillable_quantity'], sku_data["pack_count"], sku_data["bundle_cost"], sku_data["cost"], sku_data["buy_box_price"], sku_data["price"],  vendor_sku, margin]
      end
    end
    UserMailer.send_reorder_stats(output_file_url).deliver_now
  end
end
