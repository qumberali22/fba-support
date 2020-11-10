class Api::V2::FeedsController < ActionController::API
  #before_action :authenticate_user!
  include ::SellerSkusHelper
  impersonates :user

  def create
    vendor_feed = Vendor.find_by_id(params[:vendor_id]).feed
    if vendor_feed.present?
      if vendor_feed.status != 'errored'
        render json: {
          status: 406,
          message: "Your last Feed is in process, you can not place another one"
        }
        return
      else
        vendor_feed.pos.update_all(feed_id: nil)
        vendor_feed.destroy
      end
    end
    @feed = Feed.new(name: FeedService.new.feed_name(params[:vendor_id], params[:purchase_order_ids].length),
                     vendor_id: params[:vendor_id], mail_to: params[:mail_to])
    if @feed.save
      Po.where(id: params[:purchase_order_ids]).update_all(feed_id: @feed.id)
      response = {
        status: 200,
        message: "Your PO is currently under process for confirmation. You will receive an email on provided email address in couple of minutes!"
      }
      FeedCreateWorker.perform_async(@feed.id)
    else
      response = { status: 422, message: @feed.errors.full_messages }
    end
    render json: response
  end

  def by_vendor
    vendor = Vendor.find_by_id(params[:vendor_id])
    if vendor.present?
      vendor_feed = vendor.feed
      render json: { status: 200, vendor_feed: vendor_feed.as_json }
    else
      render json: { status: 200, message: "Vendor does not exist!" }
    end
  end

  def pos
    feed = Feed.find_by_id(params[:id])
    if feed.present?
      response = { status: 200, feed_pos: feed.pos }
    else
      response = { status: 404, message: "Feed doesn't exist!" }
    end
    render json: response
  end

  def destroy
    feed = Feed.find_by_id(params[:id])
    if feed.present?
      feed.pos.update_all(feed_id: nil)
      feed.destroy
      response = { status: 200, message: "Feed discarded!" }
    else
      response = { status: 200, message: "Feed doesn't exist!" }
    end
    render json: response
  end

end
