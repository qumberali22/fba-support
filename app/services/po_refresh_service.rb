class PoRefreshService
  def initialize(vendor_id, emails)
    @vendor = Vendor.find_by(id: vendor_id)
    @emails = emails.nil? ? @vendor.user.email : emails
  end

  def refresh_current_po
    pos = @vendor.pos.where(automatic_generated: false).joins(vendoritem: :vendorasin).joins("LEFT JOIN seller_skus ON vendoritems.seller_sku_id = seller_skus.id")
    UserMailer.refresh_all_pos_completion(@vendor, @emails).deliver_now if pos.blank?
    return if pos.blank?

    asin_list = pos.map{|po| po.vendoritem.vendorasin.asin}
    data_set = FetchMatchingProductDataService.new(@vendor.user, "ASIN", asin_list, true).get_data
    SaveDataSetForEntriesService.new({"FetchMatchingProductDataService" => data_set.flatten}).map_data
    base_worker = BaseWorker.new
    vendor_asin_ids = pos.map{|po| po.vendoritem.vendorasin.id}
    begin
      base_worker.refresh_bbp_by_asin(vendor_asin_ids)
      base_worker.refresh_fee_by_asin(vendor_asin_ids)
      base_worker.refresh_asin_product_adv(vendor_asin_ids)
      base_worker.refresh_estimated_sales_sequentially(vendor_asin_ids)
      pos.each do |po_item|
        next if po_item.vendoritem.nil? || po_item.vendoritem.seller_sku.nil?

        user = po_item.vendoritem.vendor.user
        sku = po_item.vendoritem.seller_sku

        GenerateTestShipmentPlanService.new(user, sku, po_item.order_bundles).generate_shipment_plan
      end
      pos.update_all(is_refresh_first_time: true)
      UserMailer.refresh_all_pos_completion(@vendor, @emails).deliver_now
      @vendor.update(last_refreshed_at: DateTime.now)
    rescue Exception => error
      message = if error.to_s.downcase.include?("valid marketplace")
                  "Please click on settings and authorize your marketplace to begin."
                elsif error.to_s.downcase.include?("throttled")
                  "Too many requests for this account, please try in 3-4 minutes!"
                else
                  error.to_s
                end
      puts message
      return
    end
  end
end
