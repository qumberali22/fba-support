class Api::V2::FeedController < ActionController::API
  before_action :authenticate_user!
  include ::SellerSkusHelper
  impersonates :user

  def feed_creation
    if Vendor.find_by_id(params[:vendor_id]).feeds.processing.count > 0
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
        message: "There is some issue. Feed Not Created"
      }
    end
    render json: response
  end

  def vendor_feeds_list
    vendor_feeds = Vendor.find_by_id(params[:vendor_id]).feeds
    render json: {
      status: 200,
      message: vendor_feeds.as_json
    }
  end

  def feed_pos_list
    feed_pos = Feed.find_by_id(params[:feed_id]).pos
    render json: {
      status: 200,
      message: feed_pos
    }
  end

end
