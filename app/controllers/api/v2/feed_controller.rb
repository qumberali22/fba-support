class Api::V2::PurchaseOrdersController < ActionController::API
  before_action :authenticate_user!
  include ::SellerSkusHelper
  impersonates :user

  def feed_creation
    @feed = Feed.new(name: FeedService.feed_name(params[:vender_id],params[:pos_list].length),
                     vender_id: params[:vender_id], mail_to: params[:mail_to])
    if @feed.save
      params[:pos_list].each do |pos|
        Po.find(pos).update(feed_id: @feed.id)
      end
      response = { status: 200, message: "Know your feed is in-process" }
    else
      response = { status: 422, message: "There is some issue. Feed Not Created" }
    end
    render json: response
  end

end
