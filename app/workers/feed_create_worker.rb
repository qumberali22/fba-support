class FeedCreateWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker
  include ::SellerSkusHelper

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform(feed_id)
    feed = Feed.find_by_id(feed_id)
    po_items = feed.pos
    if po_items.count == 0
      feed.update(error_message: 'Selected items are invalid', status: "errored")
      po_items.update_all(feed_id: nil)
      # UserMailer.feed_processing_error(feed).deliver_now
      return
    end
    user = po_items.first.vendoritem.vendor.user
    unless user.mws_key_valid
      feed.update(error_message: 'User does not have valid MWS keys!', status: "errored")
      po_items.update_all(feed_id: nil)
      # UserMailer.feed_processing_error(feed).deliver_now
      return
    end
    vendoritem_ids = po_items.pluck(:vendoritem_id)
    result = create_skus_from_vendor(vendoritem_ids, false, feed)
    error_sku_create = nil
    errored_skus = result[:error_skus] || []
    if result[:error_message].present? and !(result[:error_message].include?("Please select the valid items"))
      error_sku_create = "Seller SKUs is not created."
      error_sku_create += result[:error_message]
    end
    po_errors = po_items.map(&:sku_status).uniq.reject(&:blank?)&.first&.first(100)
    po_items.joins(:vendoritem).where("vendoritems.seller_sku_id is null").update_all(feed_id: nil)
    po_items = po_items.joins(:vendoritem).where("vendoritems.seller_sku_id is not null")
    if po_items.count == 0
      feed.update(error_message: error_sku_create.to_s.first(250).presence || po_errors, status: "errored")
      po_items.update_all(feed_id: nil)
      # UserMailer.feed_processing_error(feed).deliver_now
      # UserMailer.feed_error_to_developers(feed, error_sku_create, result).deliver_now
      return
    end
    vendor_id = po_items.first.vendoritem.vendor_id
    errored_shipment_items = []
    sku_ids = po_items.map{|item| item&.vendoritem&.seller_sku&.id}.reject(&:blank?)
    update_prepinstructions(sku_ids)

    po_items.each do |po_item|
      next if po_item.vendoritem.nil? || po_item.vendoritem.seller_sku.nil?

      user = po_item.vendoritem.vendor.user
      sku = po_item.vendoritem.seller_sku

      final_sku = GenerateTestShipmentPlanService.new(user, sku, po_item.order_bundles, errored_skus).generate_shipment_plan
      if final_sku.try(:sku_status) != "OK"
        errored_shipment_items << po_item
      end
    end
    # UserMailer.feed_completion(feed).deliver_now if feed.pos.joins(vendoritem: :seller_sku).present?
    feed.update(error_message: error_sku_create.to_s.first(100), status: "processed")
  end

end
