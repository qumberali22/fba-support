class Api::V2::PurchaseOrdersController < ActionController::API
  before_action :authenticate_user!
  include ::SellerSkusHelper
  impersonates :user

  def feed_creation
    @feed = Feed.new(name: FeedService.feed_name(params[:vender_id], params[:pos_list].length),
                     vender_id: params[:vender_id], mail_to: params[:mail_to])
    if @feed.save
      Po.where(params[:pos_list]).update_all(feed_id: @feed.id)
      response = { status: 200, message: "Know your feed is in-process" }
    else
      response = { status: 422, message: "There is some issue. Feed Not Created" }
    end
    render json: response
  end

  def vendor_feeds_list
    vendor_feeds = Feed.where(vendor_id: params[:vender_id])
    render json: { status: 200, message: vendor_feeds.as_json }
  end

  def feed_pos_list
    feed_pos = Po.where(feed_id: params[:feed_id])
    render json: { status: 200, message: feed_pos.as_json }
  end

end
