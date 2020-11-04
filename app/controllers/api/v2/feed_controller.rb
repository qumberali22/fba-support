class Api::V2::FeedController < ActionController::API
  before_action :authenticate_user!
  include ::SellerSkusHelper
  impersonates :user

  def feed_creation
    @feed = Feed.new(name: FeedService.new.feed_name(params[:vendor_id], params[:pos_list].length),
                     vendor_id: params[:vendor_id], mail_to: params[:mail_to])
    if @feed.save
      Po.where(id: params[:pos_list]).update_all(feed_id: @feed.id)
      response = { status: 200, message: "Know your feed is in-process" }
      UserMailer.feed_completion(params[:mail_to]).deliver_now
    else
      response = { status: 422, message: "There is some issue. Feed Not Created" }
    end
    render json: response
  end

  def vendor_feeds_list
    vendor_feeds = Feed.where(vendor_id: params[:vendor_id])
    render json: { status: 200, message: vendor_feeds.as_json }
  end

  def feed_pos_list
    feed_pos = Po.where(feed_id: params[:feed_id])
    render json: { status: 200, message: feed_pos }
  end

end
