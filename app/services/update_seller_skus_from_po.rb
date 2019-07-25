class UpdateSellerSkusFromPo

  def initialize
    @purchase_orders = Po.joins(:vendoritem)
    @pending_purchase_orders = PendingPo.joins(:vendoritem)
  end

  def processes_orders
    copy_data @purchase_orders
    copy_data @pending_purchase_orders
  end

  private

  def copy_data orders
    orders.each do |purchase_order|
      begin
        next if purchase_order.vendoritem.seller_sku.nil?
        purchase_order.update_related_seller_sku
      rescue => e
        puts "AN ERROR HAS OCCURED #{e}"
      end
    end
  end

end
