class UpdateSellerSkusFromPo

  def self.update_skus
    purchase_orders = Po.joins(:vendoritem)
    pending_purchase_orders = PendingPo.joins(:vendoritem)
    pos = []
    processes_orders purchase_orders
    processes_orders pending_purchase_orders
  end

  def self.processes_orders orders
    orders.each do |purchase_order|
      next if purchase_order.vendoritem.seller_sku.nil?
      vendor_item = purchase_order.vendoritem
      seller_sku = purchase_order.vendoritem.seller_sku
      vendor = vendor_item.vendor
      formatted_margin = vendor_item.margin.infinite? ? 0.0 : vendor_item.margin
      seller_sku.update(cost: vendor_item.cost, profit: vendor_item.profit, margin: formatted_margin)
      vendor.update(seller_sku_id: seller_sku.id) if vendor
    end
  end

end
