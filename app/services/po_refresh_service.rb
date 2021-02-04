class PoRefreshService
  def initialize(vendor_id)
    @vendor = Vendor.find_by(id: vendor_id)
  end

  def refresh_current_po
    return unless @vendor.po_refresh_needed?

    pos = Po.joins(vendoritem: :vendorasin).where("vendoritems.vendor_id =?", @vendor.id).joins("LEFT JOIN seller_skus ON vendoritems.seller_sku_id = seller_skus.id")
    upc_list = pos.where(vendoritem: {vendorasins: {upc: ["", nil]}}).map{|po| po.vendoritem&.upc}.reject(&:blank?)
    data_set = FetchMatchingProductDataService.new(@vendor.user, "UPC", upc_list, true).get_data
    SaveDataSetForEntriesService.new({"FetchMatchingProductDataService" => data_set.flatten}).map_data
    base_worker = BaseWorker.new
    vendor_asin_ids = pos.map{|po| po.vendoritem.vendorasin.id}
    begin
      base_worker.refresh_bbp_by_asin(vendor_asin_ids)
      base_worker.refresh_fee_by_asin(vendor_asin_ids)
      base_worker.refresh_asin_product_adv(vendor_asin_ids)
      base_worker.refres_estimated_sales(vendor_asin_ids)
      pos.each do |po_item|
        next if po_item.vendoritem.nil? || po_item.vendoritem.seller_sku.nil?

        user = po_item.vendoritem.vendor.user
        sku = po_item.vendoritem.seller_sku

        GenerateTestShipmentPlanService.new(user, sku, po_item.order_bundles).generate_shipment_plan
      end
      @vendor.update(po_refresh_at: Time.now)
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
