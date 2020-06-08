class ReListSkuWorker < BaseWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker
  sidekiq_options retry: 3
  def perform(relist_model, relist_object_id, vendorasin_id, vendoritem_id, new_sku, assign_to_same_shipments = false)
    begin
      @relist_object = Object.const_get(relist_model).find(relist_object_id)
      vendoritem = Vendoritem.find_by(id: vendoritem_id)
      seller_sku_id = vendoritem.seller_sku_id
      vendoritem.update(seller_sku_id: nil)
      fill_vendorasin([vendorasin_id])
      result = create_skus_from_vendor([vendoritem_id], @relist_object, new_sku)
      if result[:error_message].present?
        result[:error_message] = result[:error_message][0..240]
        if result[:error_message].include? 'seller account is not approved to offer seller-fulfilled'
          @relist_object.update(relist_status: 'Completed', relist_message: result[:error_message])
          @relist_object.assign_same_shipments if assign_to_same_shipments
          @relist_object.add_to_work_order(vendoritem) unless relist_model == 'LocationItem'
        else
          @relist_object.update(relist_status: 'Error', relist_message: result[:error_message])
          vendoritem.update(seller_sku_id: seller_sku_id)
          @relist_object.update(inventory_action_completed: false) if assign_to_same_shipments
        end
      else
        @relist_object.update(relist_status: 'Completed', relist_message: "Completed Successfully!")
        @relist_object.assign_same_shipments if assign_to_same_shipments
        @relist_object.add_to_work_order(vendoritem) unless relist_model == 'LocationItem'
      end
    rescue Exception => e
      vendoritem.update(seller_sku_id: seller_sku_id)
      @relist_object.update(relist_status: 'Error', relist_message: e.message[0..240])
      @relist_object.update(inventory_action_completed: false) if assign_to_same_shipments
    end
  end

  def fill_vendorasin(vendorasin_ids)
    refresh_bbp_by_asin(vendorasin_ids)
    refresh_fee_by_asin(vendorasin_ids)
    # refresh_asin_product_adv(vendorasin_ids)
    # refres_estimated_sales(vendorasin_ids)
  end
end
