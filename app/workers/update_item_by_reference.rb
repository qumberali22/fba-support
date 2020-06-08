class UpdateItemByReference < BaseWorker
  include ::SellerSkusHelper

  include Sidekiq::Worker
  include Sidekiq::Status::Worker
  sidekiq_options retry: 3
  def perform(vendorasin_id, vendoritem_id)
    begin
      vendoritem = Vendoritem.find_by(id: vendoritem_id)
      seller_sku_id = vendoritem.seller_sku_id
      vendoritem.update(seller_sku_id: nil)
      fill_vendorasin([vendorasin_id])
      create_skus_from_vendor([vendoritem_id])
    rescue Exception => e
      puts e.message
    end
  end

  def fill_vendorasin(vendorasin_ids)
    refresh_bbp_by_asin(vendorasin_ids)
    refresh_fee_by_asin(vendorasin_ids)
  end
end
