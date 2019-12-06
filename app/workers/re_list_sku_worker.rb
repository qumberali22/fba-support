class ReListSkuWorker < BaseWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker
  sidekiq_options retry: 3

  def perform(removal_shipment_id, vendorasin_id, vendoritem_id, new_sku)
    begin
      @removal_shipment = FbaRemovalShipment.find(removal_shipment_id)
      fill_vendorasin([vendorasin_id])
      result = create_skus_from_vendor([vendoritem_id], @removal_shipment, new_sku)
      if result[:error_message].present?
        if result[:error_message].include? 'seller account is not approved to offer seller-fulfilled'
          @removal_shipment.update(relist_status: 'Completed', relist_message: result[:error_message])
        else
          @removal_shipment.update(relist_status: 'Error', relist_message: result[:error_message])
        end
      else
        @removal_shipment.update(relist_status: 'Completed', relist_message: "Completed Successfully!")
        related_removal_shipments = FbaRemovalShipment.where(seller_sku_id: @removal_shipment.seller_sku_id, order_id: @removal_shipment.order_id)
        related_removal_shipments.update_all(
          relist_status: 'Completed',
          relist_message: 'Completed Successfully!',
          relist_sku: @removal_shipment.relist_sku,
          relist_asin: @removal_shipment.relist_asin,
        )
      end
    rescue Exception => e
      @removal_shipment.update(relist_status: 'Error', relist_message: e.message)
    end

  end

  def fill_vendorasin(vendorasin_ids)
    refresh_bbp_by_asin(vendorasin_ids)
    refresh_fee_by_asin(vendorasin_ids)
    refresh_asin_product_adv(vendorasin_ids)
    refres_estimated_sales(vendorasin_ids)
  end

end
