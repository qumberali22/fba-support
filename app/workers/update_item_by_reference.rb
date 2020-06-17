class UpdateItemByReference < BaseWorker

  include Sidekiq::Worker
  include Sidekiq::Status::Worker
  sidekiq_options retry: 3
  def perform(vendorasin_id, vendoritem_id, location_item_id)
    begin
      vendoritem = Vendoritem.find_by(id: vendoritem_id)
      location_item = LocationItem.find(location_item_id)
      seller_sku_id = vendoritem.seller_sku_id
      vendoritem.update(seller_sku_id: nil)
      fill_vendorasin([vendorasin_id])
      result = create_skus_from_vendor([vendoritem_id], location_item)
      if result[:error_message].present?
        result[:error_message] = result[:error_message][0..240]
        if result[:error_message].include? 'seller account is not approved to offer seller-fulfilled'
          location_item.update(relist_status: 'Completed', relist_message: result[:error_message])
        else
          location_item.update(relist_status: 'Error', relist_message: result[:error_message])
          vendoritem.update(seller_sku_id: seller_sku_id)
        end
      else
        location_item.update(relist_status: 'Completed', relist_message: "Completed Successfully!")
      end
    rescue Exception => e
      puts e.message
    end
  end

  def fill_vendorasin(vendorasin_ids)
    refresh_bbp_by_asin(vendorasin_ids)
    refresh_fee_by_asin(vendorasin_ids)
  end

end
