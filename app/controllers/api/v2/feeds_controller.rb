class Api::V2::FeedsController < ActionController::API
  before_action :authenticate_user!
  include ::SellerSkusHelper
  impersonates :user

  def create
    if Vendor.find_by_id(params[:vendor_id]).feed.processing.count > 0
      render json: {
        status: 406,
        message: "Your last Feed is in process, you can not place another one"
      }
      return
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
      response = {
        status: 422,
        message: "Some Values are missing"
      }
    end
    render json: response
  end

  def vendor_feeds
    vendor_feeds = Vendor.find_by_id(params[:vendor_id]).feeds
    render json: {
      status: 200,
      vendor_feeds: vendor_feeds.as_json
    }
  end

  def feed_pos
    feed_pos = Feed.find_by_id(params[:id]).pos
    render json: {
      status: 200,
      feed_pos: feed_pos
    }
  end

  def discard_feed
    feed = Feed.find_by_id(params[:id])
    feed.pos.update_all(feed_id: nil)
    feed.destroy
    render json: {
      status: 200,
      message: "Feed discarded"
    }
  end

end
