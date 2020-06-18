class UpdateItemByReference < BaseWorker

  include Sidekiq::Worker
  include Sidekiq::Status::Worker
  sidekiq_options retry: 3
  def perform(vendorasin_id, vendoritem_id, location_item_id, user_id)
    begin
      user = User.find(user_id)
      vendoritem = Vendoritem.find_by(id: vendoritem_id)
      vendorasin = Vendorasin.find_by(id: vendorasin_id)
      location_item = LocationItem.find(location_item_id)
      seller_sku_id = vendoritem.seller_sku_id
      vendoritem.update(seller_sku_id: nil)
      fill_vendorasin([vendorasin_id], vendorasin.asin, user, location_item)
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
      location_item.update(relist_status: 'Error', relist_message: e.message[0..240])
    end
  end

  def fill_vendorasin(vendorasin_id, asin, user, location_item)
    begin
      refresh_bbp_by_asin([vendorasin_id])
      refresh_fee_by_asin([vendorasin_id])
      product_data = user.set_client.get_matching_product_for_id(ENV['MARKETPLACE_ID'], 'ASIN', asin).parse
      parse_product_data product_data
    rescue Exception => e
      location_item.update(relist_status: 'Error', relist_message: e.message[0..240])
    end
  end

end
