class ReListSkuWorker < BaseWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker
  sidekiq_options retry: 3

  def perform(removal_shipment_id, vendorasin_id, vendoritem_id, new_sku, assign_to_same_shipments = false)
    begin
      @removal_shipment = FbaRemovalShipment.find(removal_shipment_id)
      vendoritem = Vendoritem.find_by(id: vendoritem_id)

      fill_vendorasin([vendorasin_id])
      result = create_skus_from_vendor([vendoritem_id], @removal_shipment, new_sku)
      if result[:error_message].present?
        if result[:error_message].include? 'seller account is not approved to offer seller-fulfilled'
          @removal_shipment.update(relist_status: 'Completed', relist_message: result[:error_message])
          @removal_shipment.assign_same_shipments if assign_to_same_shipments
          @removal_shipment.auto_add_to_po(vendoritem)
        else
          @removal_shipment.update(relist_status: 'Error', relist_message: result[:error_message], inventory_action_completed: false)
        end
      else
        @removal_shipment.update(relist_status: 'Completed', relist_message: "Completed Successfully!")
        @removal_shipment.assign_same_shipments if assign_to_same_shipments
        @removal_shipment.auto_add_to_po(vendoritem)
        sku = SellerSku.find_by(sku: new_sku)
        sku.set_fnsku if sku
      end
    rescue Exception => e
      @removal_shipment.update(relist_status: 'Error', relist_message: e.message, inventory_action_completed: false)
    end

  end

  def fill_vendorasin(vendorasin_ids)
    refresh_bbp_by_asin(vendorasin_ids)
    refresh_fee_by_asin(vendorasin_ids)
    refresh_asin_product_adv(vendorasin_ids)
    refres_estimated_sales(vendorasin_ids)
  end

end
