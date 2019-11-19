class ReListSkuWorker < BaseWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker
  sidekiq_options retry: 3

  def perform(removal_order_id, vendorasin_id, vendoritem_id, new_sku)
    # begin
      @removal_order = FbaFulfillmentRemovalOrderDetail.find(removal_order_id)
      fill_vendorasin([vendorasin_id])
      result = create_skus_from_vendor([vendoritem_id], new_sku)
      if result[:status] == 200
        message = result[:error_message].blank? ? 'Compeleted Successfully!' : result[:error_message]
        @removal_order.update(fulfilled_status: 'Compeleted', fulfilled_message: message)
      else
        @removal_order.update(fulfilled_status: 'Error', fulfilled_message: result[:error_message])
      end
    # rescue Exception => e
    #   @removal_order.update(fulfilled_status: 'Error', fulfilled_message: e.message)
    # end

  end

  def fill_vendorasin(vendorasin_ids)
    refresh_bbp_by_asin(vendorasin_ids)
    refresh_fee_by_asin(vendorasin_ids)
    refresh_asin_product_adv(vendorasin_ids)
    refres_estimated_sales(vendorasin_ids)
  end

end
